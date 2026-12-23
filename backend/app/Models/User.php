<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function ownedBoards(): HasMany
    {
        return $this->hasMany(Board::class, 'owner_id');
    }

    public function collaborations(): HasMany
    {
        return $this->hasMany(BoardCollaborator::class, 'user_id');
    }

    public function sharedBoards(): BelongsToMany
    {
        return $this->belongsToMany(Board::class, 'board_collaborators')
            ->withPivot(['role', 'invited_by'])
            ->withTimestamps();
    }

    public function createdSnapshots(): HasMany
    {
        return $this->hasMany(BoardSnapshot::class, 'created_by');
    }

    public function roleOn(Board $board): ?string
    {
        return $board->roleFor($this);
    }
}
