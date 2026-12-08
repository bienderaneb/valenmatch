<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_records_page_views_per_day_without_counting_screen_fragments(): void
    {
        $this->travelTo(now()->setDate(2025, 6, 15)->setTime(12, 0));

        $this->get('/')->assertOk();
        $this->get('/screens/home')->assertOk();
        $this->get('/')->assertOk();

        $this->travel(1)->days();

        $this->get('/')->assertOk();

        $this->assertDatabaseHas('daily_page_views', [
            'view_date' => '2025-06-15',
            'views' => 2,
        ]);
        $this->assertDatabaseHas('daily_page_views', [
            'view_date' => '2025-06-16',
            'views' => 1,
        ]);
    }
}
