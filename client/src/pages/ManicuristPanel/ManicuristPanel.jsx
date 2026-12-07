import { useAuth } from "../../hooks/useAuth";

// Panel de la manicurista: aquí irá la gestión de sus diseños (tarjeta "CRUD de diseños")
const ManicuristPanel = () => {
  const { user } = useAuth();

  return (
    <section className="px-6 pt-8">
      <h1 className="text-2xl font-bold">Hola, {user.name}</h1>
      <p className="mt-2 text-gray-500">Aquí podrás subir y gestionar tus diseños.</p>
    </section>
  );
};

export default ManicuristPanel;
