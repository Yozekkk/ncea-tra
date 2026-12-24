import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { EmployeeCard } from "@/components/site/EmployeeCard";
import { CommunityHero, CommunityShell } from "@/features/community/CommunityShell";
import { getActiveEmployees } from "@/lib/employees";

export const Route = createFileRoute("/workers")({
  head: () => {
    return pageHead({
      title: "Сотрудники NCEA",
      description: "Команда NCEA: разработка, дизайн, контент и управление проектами.",
      path: "/workers",
    });
  },
  component: WorkersPage,
});

function WorkersPage() {
  const employees = useQuery({
    queryKey: ["ncea", "employees", "active"],
    queryFn: getActiveEmployees,
    staleTime: 30_000,
    retry: 1,
  });
  return (
    <CommunityShell>
      <section className="community-section">
        <CommunityHero
          title="Наша команда"
          description="Разработка, дизайн, контент и управление проектами: люди, которые стоят за NCEA."
        />
        {employees.isLoading ? (
          <div className="workers-state" role="status">
            Загружаем команду NCEA…
          </div>
        ) : employees.error ? (
          <div className="workers-state workers-state--error" role="alert">
            <strong>Не удалось загрузить сотрудников</strong>
            <span>{employees.error.message}</span>
            <button type="button" onClick={() => void employees.refetch()}>
              Повторить
            </button>
          </div>
        ) : !employees.data?.length ? (
          <div className="workers-state">
            <strong>Команда скоро появится здесь</strong>
            <span>Активных карточек сотрудников пока нет.</span>
          </div>
        ) : (
          <div className="employees-deck">
            {employees.data.map((employee) => (
              <div className="employee-card-motion" key={employee.id}>
                <EmployeeCard employee={employee} />
              </div>
            ))}
          </div>
        )}
      </section>
    </CommunityShell>
  );
}
