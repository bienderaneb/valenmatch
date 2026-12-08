<?php

namespace Tests\Feature;

use App\Models\Profile;
use App\Models\TestResponse;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_receives_401_when_attempting_to_save_a_profile(): void
    {
        $user = User::factory()->create();
        $profile = Profile::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
        ]);

        $this->putJson('/api/profile', [
            'email' => $profile->email,
            'filiere' => 'L1 Droit',
            'contacts' => ['whatsapp' => '+22912345678'],
            'canal_principal' => 'whatsapp',
        ])->assertUnauthorized();

        $this->assertDatabaseMissing('profiles', [
            'id' => $profile->id,
            'filiere' => 'L1 Droit',
        ]);
    }

    public function test_guest_receives_401_when_attempting_to_save_questionnaire_answers(): void
    {
        $user = User::factory()->create();
        $profile = Profile::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
        ]);

        $this->putJson('/api/test', [
            'email' => $profile->email,
            'answers' => ['q1' => ['choice' => 'option-a']],
            'completed' => true,
        ])->assertUnauthorized();

        $this->assertDatabaseMissing('test_responses', [
            'profile_id' => $profile->id,
        ]);
    }

    public function test_profile_update_uses_the_authenticated_profile_not_a_submitted_email(): void
    {
        $user = User::factory()->create();
        $ownProfile = Profile::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
        ]);
        $otherUser = User::factory()->create();
        $otherProfile = Profile::create([
            'user_id' => $otherUser->id,
            'email' => $otherUser->email,
            'prenom' => 'Mina',
            'initiale' => 'K',
        ]);

        $this->actingAs($user)->putJson('/api/profile', [
            'email' => $otherProfile->email,
            'filiere' => 'L1 Droit',
            'contacts' => ['whatsapp' => '+22912345678'],
            'canal_principal' => 'whatsapp',
        ])->assertOk()
            ->assertJsonPath('profile.id', $ownProfile->id);

        $this->assertDatabaseHas('profiles', [
            'id' => $ownProfile->id,
            'filiere' => 'L1 Droit',
        ]);
        $this->assertDatabaseMissing('profiles', [
            'id' => $otherProfile->id,
            'filiere' => 'L1 Droit',
        ]);
    }

    public function test_registration_creates_a_profile_and_authenticates_the_new_user(): void
    {
        $this->postJson('/api/register', [
            'prenom' => 'Awa',
            'initiale' => 'D',
            'email' => 'AWA@EXAMPLE.TEST',
            'password' => 'secure-password',
        ])->assertCreated()
            ->assertJsonPath('profile.email', 'awa@example.test');

        $user = User::where('email', 'awa@example.test')->firstOrFail();

        $this->assertAuthenticatedAs($user);
        $this->assertDatabaseHas('profiles', [
            'user_id' => $user->id,
            'email' => 'awa@example.test',
        ]);
    }

    public function test_login_authenticates_the_user_and_returns_their_profile(): void
    {
        $user = User::factory()->create([
            'email' => 'awa@example.test',
            'password' => 'secure-password',
        ]);
        $profile = Profile::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
        ]);

        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'secure-password',
        ])->assertOk()
            ->assertJsonPath('profile.id', $profile->id);

        $this->assertAuthenticatedAs($user);
    }

    public function test_logout_invalidates_the_authenticated_user_session(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/logout')->assertOk();

        $this->assertGuest();
    }

    public function test_authenticated_user_saves_questionnaire_answers_to_their_profile(): void
    {
        $user = User::factory()->create();
        $profile = Profile::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
        ]);

        $this->actingAs($user)->putJson('/api/test', [
            'answers' => ['q1' => ['choice' => 'option-a']],
            'completed' => true,
        ])->assertOk()
            ->assertJsonPath('test.profile_id', $profile->id);

        $this->assertDatabaseHas('test_responses', [
            'profile_id' => $profile->id,
            'completed' => true,
        ]);
        $this->assertSame(
            ['q1' => ['choice' => 'option-a']],
            TestResponse::where('profile_id', $profile->id)->firstOrFail()->answers,
        );
    }

    public function test_questionnaire_rejects_answer_keys_outside_the_question_set(): void
    {
        $user = User::factory()->create();
        Profile::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
        ]);

        $this->actingAs($user)->putJson('/api/test', [
            'answers' => ['q31' => ['choice' => 'option-a']],
        ])->assertUnprocessable()
            ->assertInvalid(['answers']);
    }

    public function test_profile_rejects_an_unsupported_contact_network(): void
    {
        $user = User::factory()->create();
        $profile = Profile::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
        ]);

        $this->actingAs($user)->putJson('/api/profile', [
            'filiere' => 'L1 Droit',
            'contacts' => ['telegram' => '@awa'],
            'canal_principal' => 'whatsapp',
        ])->assertUnprocessable()
            ->assertInvalid(['contacts']);

        $this->assertDatabaseMissing('profiles', [
            'id' => $profile->id,
            'filiere' => 'L1 Droit',
        ]);
    }

    public function test_profile_rejects_a_primary_channel_without_a_saved_contact(): void
    {
        $user = User::factory()->create();
        $profile = Profile::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'prenom' => 'Awa',
            'initiale' => 'D',
        ]);

        $this->actingAs($user)->putJson('/api/profile', [
            'filiere' => 'L1 Droit',
            'contacts' => ['instagram' => '@awa'],
            'canal_principal' => 'whatsapp',
        ])->assertUnprocessable()
            ->assertInvalid(['canal_principal']);

        $this->assertDatabaseMissing('profiles', [
            'id' => $profile->id,
            'filiere' => 'L1 Droit',
        ]);
    }

    public function test_registration_rejects_a_populated_honeypot_without_creating_a_user(): void
    {
        $this->postJson('/api/register', [
            'prenom' => 'Awa',
            'initiale' => 'D',
            'email' => 'awa@example.test',
            'password' => 'secure-password',
            'website' => 'spam.example',
        ])->assertUnprocessable()
            ->assertInvalid([
                'website' => 'La demande ne peut pas être traitée.',
            ]);

        $this->assertDatabaseMissing('users', ['email' => 'awa@example.test']);
    }

    public function test_login_is_rate_limited_after_five_failed_attempts(): void
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/login', [
                'email' => 'missing@example.test',
                'password' => 'incorrect',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/login', [
            'email' => 'missing@example.test',
            'password' => 'incorrect',
        ])->assertTooManyRequests();
    }
}
