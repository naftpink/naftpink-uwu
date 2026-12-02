import { RouterProvider } from '@tanstack/react-router';
import { UwuProvider } from './context/UwuContext';
import { router } from './router';

export function App() {
  return (
    <UwuProvider>
      <RouterProvider router={router} />
    </UwuProvider>
  );
}
