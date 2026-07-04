import { redirect } from "next/navigation";

// A raiz sempre encaminha ao relatório; o login gate no shell trata o
// redirecionamento para /login quando não autenticado.
export default function Home() {
  redirect("/relatorio");
}
