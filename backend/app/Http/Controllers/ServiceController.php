<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\JsonResponse;

class ServiceController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => Service::orderBy('id')->get(['id', 'name', 'price'])]);
    }
}
