export const API_URL = import.meta.env.VITE_API_URL; //to which source the captured images should head towards
//const API_URL = 'https://keesha-sportful-irremediably.ngrok-free.dev';
//const API_URL = 'http://10.132.193.121:5000/api';
export const identifyBatch = async (images) => {
  const response = await fetch(`${API_URL}/identify-batch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ images }),
  });

  if (!response.ok) throw new Error('Failed to process images');
  return response.json();
};