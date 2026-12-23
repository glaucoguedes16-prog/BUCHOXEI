import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartTotals, evaluateCoupon, formatBRL, getEffectiveUnitPrice } from '../../apps/customer-web/src/utils/cartUtils.js';
import { crc16Ccitt, generatePixPayload } from '../../apps/customer-web/src/utils/pixUtils.js';

const mockEst = { delivery_fee: 6.0, free_delivery_threshold: 80.0 };
const mockItems = [
  { id: '1', name: 'X-Bucho', price: 32.9, promoPrice: 28.9 },
  { id: '2', name: 'Pizza', price: 50.0, promoPrice: null },
];

test('formata valores em BRL corretamente', () => {
  const formatted = formatBRL(28.9);
  assert.match(formatted, /28,90/);
});

test('usa preço promocional quando menor que o preço cheio', () => {
  assert.equal(getEffectiveUnitPrice(mockItems[0]), 28.9);
  assert.equal(getEffectiveUnitPrice(mockItems[1]), 50.0);
});

test('calcula subtotal, taxa de entrega padrão e total corretamente', () => {
  const totals = calculateCartTotals(mockItems, { '1': 1 }, mockEst);
  assert.equal(totals.subtotal, 28.9);
  assert.equal(totals.deliveryFee, 6.0);
  assert.equal(totals.total, 34.9);
});

test('aplica frete grátis quando atinge o limite do estabelecimento', () => {
  const totals = calculateCartTotals(mockItems, { '1': 1, '2': 2 }, mockEst);
  assert.equal(totals.subtotal, 128.9);
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.total, 128.9);
});

test('valida cupom percentual com teto de desconto', () => {
  const coupon = { code: 'BEMVINDO15', discount_type: 'percent', discount_value: 15, min_order_amount: 35, max_discount_amount: 20, is_active: true };
  const res = evaluateCoupon(coupon, 200, 6);
  assert.equal(res.valid, true);
  assert.equal(res.discount, 20);
});

test('gera payload Pix EMV com CRC16 válido', () => {
  const payload = generatePixPayload({
    pixKey: 'contato@buchoxei.com.br',
    merchantName: 'BUCHO XEI',
    merchantCity: 'CATOLE DO ROCHA',
    amount: 34.9,
    txid: 'BX123456',
  });
  assert.ok(payload.startsWith('000201'));
  assert.ok(payload.includes('br.gov.bcb.pix'));
  assert.ok(payload.includes('CATOLE DO ROCHA'));
  assert.equal(payload.slice(-4), crc16Ccitt(payload.slice(0, -4)));
});
