<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['user_id', 'email', 'prenom', 'initiale', 'filiere', 'contacts', 'canal_principal', 'tags'])]
class Profile extends Model
{
    protected function casts(): array
    {
        return [
            'contacts' => 'array',
            'tags' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class);
    }

    public function testResponse(): HasOne
    {
        return $this->hasOne(TestResponse::class);
    }
}
