<?php

use App\Http\Controllers\CaseroController;
use App\Models\Entities\Casero;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CaseroControllerTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->app->make('db');
        $this->app['config']->set('database.default', 'caseros_test');
        $this->app['config']->set('database.connections.caseros_test', [
            'driver' => 'sqlite',
            'database' => ':memory:',
            'prefix' => '',
        ]);
        require_once __DIR__.'/../database/migrations/2026_05_08_000001_create_caseros_table.php';
        (new CreateCaserosTable())->up();
    }

    private function request(array $data, $id = null): Request
    {
        $request = Request::create('/api/caseros', $id === null ? 'POST' : 'PUT', $data);
        $request->setRouteResolver(function () use ($id) {
            return [true, [], ['id' => $id]];
        });
        return $request;
    }

    public function testCreatesMultipleCaserosWithoutOptionalIdentifiers(): void
    {
        $controller = new CaseroController();
        foreach (['', '   ', null] as $blank) {
            $response = $controller->store($this->request([
                'nombre' => 'Casero de prueba', 'curp' => $blank, 'rfc' => $blank,
                'monto_renta' => '',
            ]));
            $this->assertSame(201, $response->getStatusCode());
            $data = $response->getData(true)['data'];
            $this->assertNull($data['curp']);
            $this->assertNull($data['rfc']);
            $this->assertNull($data['monto_renta']);
        }
        $this->assertSame(3, Casero::count());
    }

    public function testBlankIdentifiersDoNotConflictWithLegacyEmptyStrings(): void
    {
        DB::table('caseros')->insert(['nombre' => 'Anterior', 'curp' => '', 'rfc' => '']);
        $response = (new CaseroController())->store($this->request([
            'nombre' => 'Nuevo', 'curp' => '', 'rfc' => '',
        ]));
        $this->assertSame(201, $response->getStatusCode());
        $this->assertSame(2, Casero::count());
    }

    public function testUpdatesCanClearIdentifiersAndPreserveOmittedFields(): void
    {
        $casero = Casero::create(['nombre' => 'Prueba', 'curp' => 'AAAA000101HDFBBB01', 'rfc' => 'AAAA000101AAA']);
        $controller = new CaseroController();
        $response = $controller->update($this->request(['nombre' => 'Editado'], $casero->id), $casero->id);
        $this->assertSame(200, $response->getStatusCode());
        $this->assertSame('AAAA000101AAA', $casero->fresh()->rfc);
        $response = $controller->update($this->request(['curp' => '', 'rfc' => '  '], $casero->id), $casero->id);
        $this->assertSame(200, $response->getStatusCode());
        $this->assertNull($casero->fresh()->curp);
        $this->assertNull($casero->fresh()->rfc);
    }

    public function testRealDuplicateIdentifiersStillReturnValidationErrors(): void
    {
        $existing = Casero::create(['nombre' => 'Existente', 'curp' => 'AAAA000101HDFBBB01', 'rfc' => 'AAAA000101AAA']);
        $other = Casero::create(['nombre' => 'Otro']);
        $controller = new CaseroController();
        foreach (['curp', 'rfc'] as $field) {
            $payload = ['nombre' => 'Duplicado', $field => $existing->$field];
            $response = $controller->store($this->request($payload));
            $this->assertSame(422, $response->getStatusCode());
            $this->assertArrayHasKey($field, $response->getData(true)['errors']);
            $response = $controller->update($this->request($payload, $other->id), $other->id);
            $this->assertSame(422, $response->getStatusCode());
        }
        $response = $controller->update($this->request(['rfc' => $existing->rfc], $existing->id), $existing->id);
        $this->assertSame(200, $response->getStatusCode());
    }
}
