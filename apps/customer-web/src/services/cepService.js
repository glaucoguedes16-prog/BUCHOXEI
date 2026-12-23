import axios from 'axios';

export const fetchAddressByCep = async (cep) => {
  const digits = String(cep || '').replace(/\D/g, '');
  if (digits.length !== 8) {
    throw new Error('Informe um CEP válido com 8 dígitos.');
  }
  const { data } = await axios.get(`https://viacep.com.br/ws/${digits}/json/`, { timeout: 6000 });
  if (data?.erro) {
    throw new Error('CEP não encontrado.');
  }
  return {
    postalCode: data.cep || digits,
    street: data.logradouro || '',
    neighborhood: data.bairro || '',
    city: data.localidade || '',
    state: data.uf || '',
  };
};
