// Gerador de payload Pix estático EMV BR Code (padrão Banco Central do Brasil)
const sanitizeAscii = (str, maxLen) =>
  String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 .\-@]/g, '')
    .trim()
    .slice(0, maxLen);

const tlv = (id, value) => {
  const str = String(value);
  return `${id}${String(str.length).padStart(2, '0')}${str}`;
};

export const crc16Ccitt = (payload) => {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
};

export const generatePixPayload = ({
  pixKey,
  merchantName = 'BUCHO XEI',
  merchantCity = 'CATOLE DO ROCHA',
  amount = 0,
  txid = 'BUCHOXEI',
}) => {
  const cleanKey = String(pixKey || '').trim();
  if (!cleanKey) return '';

  const cleanName = sanitizeAscii(merchantName, 25).toUpperCase() || 'BUCHO XEI';
  const cleanCity = sanitizeAscii(merchantCity, 15).toUpperCase() || 'CATOLE DO ROCHA';
  const cleanTxid = sanitizeAscii(txid, 25).replace(/\s+/g, '') || '***';

  const merchantAccountInfo = tlv('00', 'br.gov.bcb.pix') + tlv('01', cleanKey);
  const additionalData = tlv('05', cleanTxid);
  const amountField = Number(amount) > 0 ? tlv('54', Number(amount).toFixed(2)) : '';

  const partial =
    tlv('00', '01') +
    tlv('26', merchantAccountInfo) +
    tlv('52', '0000') +
    tlv('53', '986') +
    amountField +
    tlv('58', 'BR') +
    tlv('59', cleanName) +
    tlv('60', cleanCity) +
    tlv('62', additionalData) +
    '6304';

  return `${partial}${crc16Ccitt(partial)}`;
};
