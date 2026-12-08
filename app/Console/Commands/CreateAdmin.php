<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('valenmatch:admin:create {email : Email de connexion de l’administrateur}')]
#[Description('Create a ValenMatch administrator account')]
class CreateAdmin extends Command
{
    public function handle(): int
    {
        $email = strtolower((string) $this->argument('email'));
        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Adresse email invalide.');

            return self::FAILURE;
        }

        if (User::where('email', $email)->exists()) {
            $this->error('Un compte utilise déjà cette adresse email.');

            return self::FAILURE;
        }

        $password = (string) env('ADMIN_INITIAL_PASSWORD');
        if ($password === '') {
            $password = (string) $this->secret('Mot de passe administrateur (16 caractères minimum)');
            $confirmation = (string) $this->secret('Confirmer le mot de passe');
            if (! hash_equals($password, $confirmation)) {
                $this->error('Les mots de passe ne correspondent pas.');

                return self::FAILURE;
            }
        }

        if (strlen($password) < 16) {
            $this->error('Le mot de passe administrateur doit contenir au moins 16 caractères.');

            return self::FAILURE;
        }

        $admin = new User([
            'name' => 'Administrateur ValenMatch',
            'email' => $email,
            'password' => $password,
        ]);
        $admin->forceFill(['is_admin' => true])->save();

        $this->info('Compte administrateur créé : '.$email);
        $this->line('Conservez le mot de passe séparément ; il ne sera pas affiché de nouveau.');

        return self::SUCCESS;
    }
}
