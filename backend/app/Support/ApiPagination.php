<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

final class ApiPagination
{
    /**
     * @return array{items: Collection, meta: array{page: int, perPage: int, total: int, totalPages: int}}
     */
    public static function paginate(Builder $query, int $page, int $perPage): array
    {
        $total = (int) (clone $query)->count();
        $totalPages = (int) ceil($total / $perPage);
        $page = min($page, max(1, $totalPages));

        return [
            'items' => $query->forPage($page, $perPage)->get(),
            'meta' => [
                'page' => $page,
                'perPage' => $perPage,
                'total' => $total,
                'totalPages' => $totalPages,
            ],
        ];
    }
}
