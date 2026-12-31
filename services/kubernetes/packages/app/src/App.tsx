import { createApp } from '@backstage/frontend-defaults';
import { navModule } from './modules/nav';
import { homeModule } from './modules/home';

export default createApp({
  features: [navModule, homeModule],
});
