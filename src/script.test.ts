import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const scriptPath = path.resolve(process.cwd(), 'script.js');
const scriptCode = fs.readFileSync(scriptPath, 'utf8');
const datosPath = path.resolve(process.cwd(), 'datos.json');
const datosEjemplo = JSON.parse(fs.readFileSync(datosPath, 'utf8'));

function cargarLogica() {
  const sandbox: { module: { exports: Record<string, any> } } = {
    module: { exports: {} },
  };
  vm.runInNewContext(scriptCode, sandbox);
  return sandbox.module.exports;
}

const { normalizarTexto, escaparHtml, filtrarRegalos, elegirSorpresa } = cargarLogica();

test('datos.json tiene exactamente 3 regalos sin etiqueta pareja ni ocasion', () => {
  assert.equal(datosEjemplo.length, 3);
  for (const regalo of datosEjemplo) {
    assert.ok(regalo.id);
    assert.ok(regalo.nombre);
    assert.ok(regalo.emoji);
    assert.ok(regalo.descripcion);
    assert.ok(['virtual', 'imprimible', 'codigo'].includes(regalo.tipo));
    assert.ok(regalo.archivo);
    assert.ok(regalo.formato);
    assert.equal('ocasion' in regalo, false);
    assert.equal('etiquetas' in regalo, false);
  }
});

test('normalizarTexto y filtrarRegalos combinan categoría y búsqueda', () => {
  assert.equal(normalizarTexto('  Código '), 'codigo');
  assert.equal(filtrarRegalos(datosEjemplo, 'todos', '').length, 3);
  assert.equal(filtrarRegalos(datosEjemplo, 'virtual', '').length, 1);
  assert.equal(filtrarRegalos(datosEjemplo, 'imprimible', '').length, 1);
  assert.equal(filtrarRegalos(datosEjemplo, 'codigo', '').length, 1);
  assert.equal(filtrarRegalos(datosEjemplo, 'todos', 'playlist').length, 1);
  assert.equal(filtrarRegalos(datosEjemplo, 'imprimible', 'pdf').length, 1);
  assert.equal(filtrarRegalos(datosEjemplo, 'virtual', 'cuaderno').length, 0);
});

test('elegirSorpresa devuelve un regalo distinto cuando hay opciones', () => {
  const elegido = elegirSorpresa(datosEjemplo, 'carta-digital');
  assert.ok(elegido);
  assert.notEqual(elegido.id, 'carta-digital');
  assert.equal(elegirSorpresa([], null), null);
});

test('escaparHtml protege contra HTML inesperado', () => {
  assert.equal(
    escaparHtml('<script>"hola"&\'chau\'</script>'),
    '&lt;script&gt;&quot;hola&quot;&amp;&#39;chau&#39;&lt;/script&gt;'
  );
});
