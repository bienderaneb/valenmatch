<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SitePagesTest extends TestCase
{
    use RefreshDatabase;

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

    public function test_signup_and_login_screens_expose_required_form_fields(): void
    {
        $this->get('/screens/signup')
            ->assertOk()
            ->assertSee('id="signup-form"', false)
            ->assertSee('name="website"', false)
            ->assertSee('name="email"', false)
            ->assertSee('required', false);

        $this->get('/screens/login')
            ->assertOk()
            ->assertSee('id="login-form"', false)
            ->assertSee('name="password"', false)
            ->assertSee('required', false);
    }

    public function test_admin_page_is_served_by_laravel(): void
    {
        $this->get('/admin')
            ->assertOk()
            ->assertSee('Connexion administrateur')
            ->assertSee('id="metric-page-views"', false)
            ->assertSee('assets/admin-space.js');
    }

    public function test_missing_page_uses_the_custom_not_found_view(): void
    {
        $this->get('/page-inexistante')
            ->assertNotFound()
            ->assertSee('Page introuvable')
            ->assertSee('Retour à l’accueil');
    }
}
