<?php

use App\Http\Controllers\ClientController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ClientControllerTest extends TestCase
{
    private $originalRows;
    private $localMysql = false;

    protected function setUp(): void
    {
        parent::setUp();
        $this->app->make('db');
        $this->localMysql = getenv('TEST_LOCAL_MYSQL') === '1';
        if ($this->localMysql) {
            $db = DB::connection();
            $this->assertSame('mysql', $db->getDriverName());
            $this->assertSame('db', $db->getConfig('host'));
            $this->assertSame('espectaculares', $db->getDatabaseName());
            $table = DB::selectOne('SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?', ['clientes']);
            $this->assertSame('InnoDB', $table->ENGINE);
            $this->originalRows = DB::table('clientes')->orderBy('id')->get()->toJson();
            DB::beginTransaction();
        } else {
            $this->app['config']->set('database.default', 'clients_test');
            $this->app['config']->set('database.connections.clients_test', [
                'driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '',
            ]);
            require_once __DIR__.'/../database/migrations/2026_03_28_000001_create_clientes_table.php';
            (new CreateClientesTable())->up();
        }
    }

    protected function tearDown(): void
    {
        try {
            if ($this->localMysql && $this->originalRows !== null) {
                DB::rollBack();
                $this->assertSame($this->originalRows, DB::table('clientes')->orderBy('id')->get()->toJson(), 'Los registros originales deben permanecer intactos.');
            }
        } finally {
            parent::tearDown();
        }
    }

    public function testPlaceholderIdentifiersCanBeUsedByMultipleClients(): void
    {
        $controller = new ClientController();
        $name = 'TEST_CLIENT_X_' . bin2hex(random_bytes(5));
        foreach (['rfc' => str_repeat('X', 13), 'curp' => str_repeat('X', 18)] as $field => $value) {
            if (!DB::table('clientes')->where($field, $value)->exists()) {
                DB::table('clientes')->insert(['nombre' => $name, $field => $value]);
            }
        }
        // Primero reproduce la edición de otro cliente con el marcador ya usado.
        $id = DB::table('clientes')->insertGetId(['nombre' => $name]);
        foreach ([13, 12, 13] as $length) {
            $payload = ['nombre' => $name, 'rfc' => str_repeat('X', $length), 'curp' => str_repeat('X', 18)];
            $response = $controller->update(Request::create('/api/clientes/'.$id, 'PUT', $payload), $id);
            $this->assertSame(200, $response->getStatusCode());
            $row = DB::table('clientes')->find($id);
            $this->assertNull($row->rfc);
            $this->assertNull($row->curp);

            $response = $controller->store(Request::create('/api/clientes', 'POST', $payload));
            $this->assertSame(201, $response->getStatusCode());
            $row = DB::table('clientes')->find($response->getData(true)['data']['id']);
            $this->assertNull($row->rfc);
            $this->assertNull($row->curp);
        }
    }

    public function testCreateAndUpdateWithOptionalAndDuplicateIdentifiers(): void
    {
        $controller = new ClientController();
        $name = 'TEST_CLIENT_' . bin2hex(random_bytes(5));
        // Simula datos anteriores sin modificar clientes existentes.
        foreach (['curp', 'rfc'] as $field) {
            if (!DB::table('clientes')->where($field, '')->exists()) {
                DB::table('clientes')->insert(['nombre' => $name, $field => '']);
            }
        }
        $ids = [];
        foreach (['', '   ', null] as $blank) {
            $response = $controller->store(Request::create('/api/clientes', 'POST', [
                'nombre' => $name, 'curp' => $blank, 'rfc' => $blank, 'email' => '',
            ]));
            $this->assertSame(201, $response->getStatusCode());
            $id = $response->getData(true)['data']['id'];
            $ids[] = $id;
            $row = DB::table('clientes')->find($id);
            $this->assertNull($row->curp);
            $this->assertNull($row->rfc);
            $this->assertNull($row->email);
        }
        $values = ['curp' => 'TEST' . strtoupper(bin2hex(random_bytes(7))), 'rfc' => 'T' . strtoupper(bin2hex(random_bytes(6)))];
        $update = function (array $data, int $id) use ($controller, $name) {
            return $controller->update(Request::create('/api/clientes/'.$id, 'PATCH', ['nombre' => $name] + $data), $id);
        };
        $this->assertSame(200, $update($values, $ids[0])->getStatusCode());
        $this->assertSame(200, $update($values, $ids[0])->getStatusCode());
        foreach ($values as $field => $value) {
            foreach (['create', 'update'] as $operation) {
                try {
                    if ($operation === 'create') {
                        $controller->store(Request::create('/api/clientes', 'POST', ['nombre' => $name, $field => $value]));
                    } else {
                        $update([$field => $value], $ids[1]);
                    }
                    $this->fail('Debe rechazar identificadores duplicados.');
                } catch (ValidationException $exception) {
                    $this->assertSame(422, $exception->status);
                    $this->assertArrayHasKey($field, $exception->errors());
                }
            }
        }
        $this->assertSame(200, $update([], $ids[0])->getStatusCode());
        $row = DB::table('clientes')->find($ids[0]);
        $this->assertSame($values['curp'], $row->curp);
        $this->assertSame($values['rfc'], $row->rfc);
        $this->assertSame(200, $update(['curp' => '', 'rfc' => '   '], $ids[0])->getStatusCode());
        $row = DB::table('clientes')->find($ids[0]);
        $this->assertNull($row->curp);
        $this->assertNull($row->rfc);
    }
}
