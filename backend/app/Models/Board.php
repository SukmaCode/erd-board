<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'owner_id',
    'title',
    'description',
    'dialect',
    'share_token',
    'is_public',
    'nodes_json',
    'edges_json',
    'viewport_json',
    'last_edited_by',
    'canvas_updated_at'
])]
class Board extends Model
{
    use HasFactory, SoftDeletes;

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
            'nodes_json' => 'array',
            'edges_json' => 'array',
            'viewport_json' => 'array',
            'canvas_updated_at' => 'datetime',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function lastEditedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'last_edited_by');
    }

    public function snapshots(): HasMany
    {
        return $this->hasMany(BoardSnapshot::class)
            ->orderByDesc('version_number');
    }

    public function latestSnapshot(): HasOne
    {
        return $this->hasOne(BoardSnapshot::class)
            ->latestOfMany('version_number');
    }

    public function collaborators(): HasMany
    {
        return $this->hasMany(BoardCollaborator::class);
    }

    public function collaboratorUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'board_collaborators')
            ->withPivot(['role', 'invited_by'])
            ->withTimestamps();
    }
}
