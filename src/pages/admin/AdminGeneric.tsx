interface AdminGenericProps {
  title: string;
  description: string;
  icon: string;
}

export default function AdminGeneric({ title, description, icon }: AdminGenericProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <p className="text-5xl mb-4">{icon}</p>
      <h1 className="font-display text-2xl font-bold mb-2" style={{ color: "#E8EAF0" }}>{title}</h1>
      <p className="text-sm max-w-sm" style={{ color: "#6B7A99" }}>{description}</p>
      <div className="mt-6 px-5 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#4F8EF7", opacity: 0.7 }}>
        Coming Soon
      </div>
    </div>
  );
}
