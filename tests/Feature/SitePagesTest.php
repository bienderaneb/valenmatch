<?php

namespace Tests\Feature;

use Tests\TestCase;

class SitePagesTest extends TestCase
{
    public function test_home_page_uses_the_laravel_app_shell(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('assets/layout.js')
            ->assertSee('assets/app.js')
            ->assertSee('id="screens"', false);
    }

    public function test_active_screens_are_served_as_blade_views_and_unknown_screens_are_rejected(): void
    {
        $this->get('/screens/home')
            ->assertOk()
            ->assertSee('id="s-home"', false);

        $this->get('/screens/not-a-screen')->assertNotFound();
    }

    public function test_admin_page_is_served_by_laravel(): void
    {
        $this->get('/admin')
            ->assertOk()
            ->assertSee('Connexion administrateur')
            ->assertSee('assets/admin-space.js');
    }
}
