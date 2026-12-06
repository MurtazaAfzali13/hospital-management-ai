import { createClient } from "@/lib/supabase/server";

export default async function TestDbPage() {
  const supabase = await createClient();

  const { data: doctors, error } = await supabase
    .from("doctors")
    .select("*")
    .limit(5);

  return (
    <div className="p-8 font-mono text-sm" dir="ltr">
      <h1 className="text-xl font-bold mb-4">Supabase Connection Test</h1>
      {error ? (
        <div className="p-4 bg-red-100 text-red-800 rounded">
          <strong>Connection / Query Error:</strong> {error.message}
        </div>
      ) : (
        <div className="p-4 bg-green-100 text-green-800 rounded">
          <strong>Connected Successfully!</strong>
          <pre className="mt-2">{JSON.stringify(doctors, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}