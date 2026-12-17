import { ModelArmorClient } from '@google-cloud/modelarmor';

async function listTemplates() {
  const projectId = 'stevedemo-dec12';
  const location = 'us';
  const client = new ModelArmorClient();
  try {
    const [templates] = await client.listTemplates({
      parent: `projects/${projectId}/locations/${location}`
    });
    console.log('Templates in us:', templates.map(t => t.name));
  } catch (err: any) {
    console.log('Failed to list templates in us:', err.message);
  }

  const locationGlobal = 'global';
  try {
    const [templates] = await client.listTemplates({
      parent: `projects/${projectId}/locations/${locationGlobal}`
    });
    console.log('Templates in global:', templates.map(t => t.name));
  } catch (err: any) {
    console.log('Failed to list templates in global:', err.message);
  }
}

listTemplates();
