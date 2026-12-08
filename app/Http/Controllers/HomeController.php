<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class HomeController extends Controller
{
    public function __invoke(): View
    {
        $today = now('Europe/Paris')->toDateString();

        DB::table('daily_page_views')->insertOrIgnore([
            'view_date' => $today,
            'views' => 0,
        ]);

        DB::table('daily_page_views')
            ->where('view_date', $today)
            ->increment('views');

        return view('app');
    }
}
