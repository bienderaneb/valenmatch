(function () {
  "use strict";

  var nextSelectId = 0;

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function enhance(select) {
    if (select.dataset.searchableSelect === "true") return;
    select.dataset.searchableSelect = "true";

    var parent = select.parentNode;
    var originalWidth = select.style.width;
    var options = Array.prototype.map.call(select.options, function (option) {
      return option.cloneNode(true);
    });
    var selectedValue = select.value;
    var selectLabels = select.labels;
    var label = select.getAttribute("aria-label")
      || (selectLabels && selectLabels.length ? selectLabels[0].textContent.trim() : "cette liste");
    var selectId = select.id || "searchable-select-" + (++nextSelectId);
    var control = document.createElement("div");
    control.className = "searchable-select-control";
    if (select.classList.contains("admin-filter")) {
      control.classList.add("admin-filter-control");
    }
    if (originalWidth) control.style.width = originalWidth;

    var search = document.createElement("input");
    search.type = "text";
    search.className = "input select searchable-select-input";
    search.id = selectId + "-search";
    search.placeholder = (options.find(function (option) {
      return option.value === "";
    }) || {}).textContent || "Choisir…";
    search.autocomplete = "off";
    search.setAttribute("role", "combobox");
    search.setAttribute("aria-label", label);
    search.setAttribute("aria-autocomplete", "list");
    search.setAttribute("aria-haspopup", "listbox");
    search.setAttribute("aria-expanded", "false");

    var list = document.createElement("ul");
    list.className = "searchable-select-options";
    list.id = selectId + "-options";
    list.setAttribute("role", "listbox");
    search.setAttribute("aria-controls", list.id);

    if (selectLabels) {
      Array.prototype.forEach.call(selectLabels, function (selectLabel) {
        if (selectLabel.htmlFor === select.id) {
          selectLabel.htmlFor = search.id;
        }
      });
    }

    parent.insertBefore(control, select);
    control.appendChild(search);
    control.appendChild(list);
    control.appendChild(select);
    select.classList.add("searchable-native-select");
    select.setAttribute("aria-hidden", "true");
    select.tabIndex = -1;
    select.hidden = true;

    var filteredOptions = [];
    var activeIndex = -1;

    function syncInput() {
      var selectedOption = options.find(function (option) {
        return option.value === select.value;
      });
      selectedValue = select.value;
      search.value = selectedValue && selectedOption ? selectedOption.textContent : "";
    }

    function closeList() {
      control.classList.remove("is-open");
      search.setAttribute("aria-expanded", "false");
      search.removeAttribute("aria-activedescendant");
      activeIndex = -1;
    }

    function setActiveOption(index) {
      activeIndex = index;
      var items = list.querySelectorAll('[role="option"]');
      items.forEach(function (item, itemIndex) {
        item.classList.toggle("is-active", itemIndex === activeIndex);
      });
      if (activeIndex >= 0 && items[activeIndex]) {
        search.setAttribute("aria-activedescendant", items[activeIndex].id);
      } else {
        search.removeAttribute("aria-activedescendant");
      }
    }

    function chooseOption(option) {
      if (option.disabled) return;
      select.value = option.value;
      search.value = "";
      syncInput();
      closeList();
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function renderOptions(query) {
      var normalizedQuery = normalize(query);
      filteredOptions = options.filter(function (option) {
        return !normalizedQuery
          || normalize(option.textContent + " " + option.value).indexOf(normalizedQuery) !== -1;
      });
      activeIndex = -1;
      list.replaceChildren();

      if (!filteredOptions.length) {
        var emptyOption = document.createElement("li");
        emptyOption.className = "searchable-select-empty";
        emptyOption.textContent = "Aucun résultat";
        emptyOption.setAttribute("role", "presentation");
        list.appendChild(emptyOption);
        return;
      }

      filteredOptions.forEach(function (option, index) {
        var item = document.createElement("li");
        item.id = list.id + "-option-" + index;
        item.className = "searchable-select-option";
        item.textContent = option.textContent;
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", option.value === selectedValue ? "true" : "false");
        if (option.disabled) item.setAttribute("aria-disabled", "true");
        item.addEventListener("mousedown", function (event) {
          event.preventDefault();
        });
        item.addEventListener("mouseenter", function () {
          if (!option.disabled) setActiveOption(index);
        });
        item.addEventListener("click", function () {
          chooseOption(option);
        });
        list.appendChild(item);
      });
    }

    function openList(query) {
      renderOptions(query);
      control.classList.add("is-open");
      search.setAttribute("aria-expanded", "true");
    }

    function moveActiveOption(direction) {
      var enabledIndexes = [];
      filteredOptions.forEach(function (option, index) {
        if (!option.disabled) enabledIndexes.push(index);
      });
      if (!enabledIndexes.length) return;

      var currentPosition = enabledIndexes.indexOf(activeIndex);
      var nextPosition;
      if (currentPosition === -1) {
        nextPosition = direction > 0 ? 0 : enabledIndexes.length - 1;
      } else {
        nextPosition = (currentPosition + direction + enabledIndexes.length) % enabledIndexes.length;
      }
      setActiveOption(enabledIndexes[nextPosition]);
    }

    search.addEventListener("focus", function () {
      openList("");
      if (search.value) search.select();
    });
    search.addEventListener("input", function () {
      openList(search.value);
    });
    search.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!control.classList.contains("is-open")) openList(search.value);
        moveActiveOption(event.key === "ArrowDown" ? 1 : -1);
      } else if (event.key === "Enter" && control.classList.contains("is-open")) {
        event.preventDefault();
        var option = filteredOptions[activeIndex];
        if (!option && filteredOptions.length === 1) option = filteredOptions[0];
        if (option) chooseOption(option);
      } else if (event.key === "Escape") {
        search.value = "";
        syncInput();
        closeList();
      }
    });
    search.addEventListener("blur", function () {
      window.setTimeout(function () {
        if (!control.contains(document.activeElement)) {
          syncInput();
          closeList();
        }
      }, 0);
    });
    select.addEventListener("change", function () {
      syncInput();
      closeList();
    });
    syncInput();
  }

  function enhanceWithin(node) {
    if (node.matches && node.matches("select")) enhance(node);
    if (node.querySelectorAll) {
      node.querySelectorAll("select").forEach(enhance);
    }
  }

  function initialize() {
    document.querySelectorAll("select").forEach(enhance);
    new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType === Node.ELEMENT_NODE) enhanceWithin(node);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
