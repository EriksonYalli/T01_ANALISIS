import { useData, SurveyData } from '../contexts/DataContext';
import { MetricCard } from '../components/charts/MetricCard';
import { ChartCard } from '../components/charts/ChartCard';
import { Users, UserCheck, Calendar, MapPin } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieLabelRenderProps } from 'recharts';
import { Alert, AlertDescription } from '../components/ui/alert';
import { AlertCircle } from 'lucide-react';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

export default function Overview() {
  const { data, isDataLoaded } = useData();

  if (!isDataLoaded) {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-bold">Overview Dashboard</h2>
        <Alert>
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>
            Please upload an Excel dataset to view the dashboard analytics.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const totalResponses = data.length;
  console.log('Primer registro:', data[0]);
  console.log('Columnas disponibles:', Object.keys(data[0] || {}));

  const genderData = Object.entries(
    data.reduce((acc: Record<string, number>, item: SurveyData) => {
      const gender = item['3. ¿Cuál es tu género?'];
      console.log('Género encontrado:', gender); // Debug
      if (gender && gender.toString().trim() !== '') {
        const genderClean = gender.toString().trim();
        acc[genderClean] = (acc[genderClean] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const avgAge = (
    data.reduce((sum: number, item: SurveyData) => sum + Number(item['4. ¿Cuál es tu edad actual?'] || 0), 0) /
    Math.max(1, data.length)
  ).toFixed(1);

  const districtData = Object.entries(
    data.reduce((acc: Record<string, number>, item: SurveyData) => {
      const district = item['5. ¿Cuál es tu distrito donde vives?'];
      if (district) {
        acc[district.toString()] = (acc[district.toString()] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>)
  )
    .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  const studyLevelData = Object.entries(
    data.reduce((acc: Record<string, number>, item: SurveyData) => {
      const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
      if (level) {
        acc[level.toString()] = (acc[level.toString()] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const budgetData = Object.entries(
    data.reduce((acc: Record<string, number>, item: SurveyData) => {
      const budget = item['10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?'];
      if (budget) {
        acc[budget.toString()] = (acc[budget.toString()] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const careerGenderData = Object.entries(
    data.reduce((acc: Record<string, { Hombre: number; Mujer: number }>, item: SurveyData) => {
      const career = item['8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)'] || item['8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)'];
      const gender = item['3. ¿Cuál es tu género?'];
      if (career && (gender === 'Hombre' || gender === 'Mujer')) {
        const careerKey = career.toString();
        if (!acc[careerKey]) {
          acc[careerKey] = { Hombre: 0, Mujer: 0 };
        }
        acc[careerKey][gender as 'Hombre' | 'Mujer']++;
      }
      return acc;
    }, {} as Record<string, { Hombre: number; Mujer: number }>)
  ).map(([name, counts]) => ({ name, ...counts }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Overview Dashboard</h2>
        <p className="mt-1 text-muted-foreground">
          Summary metrics and key insights from survey responses
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Responses"
          value={totalResponses}
          icon={Users}
          color="primary"
        />
        <MetricCard
          title="Gender Distribution"
          value={genderData.length}
          icon={UserCheck}
          trend="categories"
          color="secondary"
        />
        <MetricCard
          title="Average Age"
          value={avgAge}
          icon={Calendar}
          trend="years old"
          color="accent"
        />
        <MetricCard
          title="Districts Covered"
          value={districtData.length}
          icon={MapPin}
          color="primary"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard title="Distribución por Género">
          {genderData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: PieLabelRenderProps) => {
                    if (!props || props.percent == null || props.name == null) return '';
                    const percent = typeof props.percent === 'number' ? props.percent : Number(props.percent);
                    return `${String(props.name)}: ${(percent * 100).toFixed(0)}%`;
                  }}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No data available
            </div>
          )}
        </ChartCard>

        <ChartCard title="Top 5 Distritos">
          {districtData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={districtData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No data available
            </div>
          )}
        </ChartCard>

        <ChartCard title="Nivel de Estudios Deseado">
          {studyLevelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={studyLevelData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: PieLabelRenderProps) => {
                    if (!props || props.percent == null || props.name == null) return '';
                    const percent = typeof props.percent === 'number' ? props.percent : Number(props.percent);
                    return `${String(props.name)}: ${(percent * 100).toFixed(0)}%`;
                  }}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {studyLevelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No data available
            </div>
          )}
        </ChartCard>

        <ChartCard title="Presupuesto Mensual">
          {budgetData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-20} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No data available
            </div>
          )}
        </ChartCard>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-1">
        <ChartCard title="Carreras por Género">
          {careerGenderData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={careerGenderData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={120} interval={0} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Hombre" fill="hsl(var(--chart-1))" />
                <Bar dataKey="Mujer" fill="hsl(var(--chart-2))" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No data available
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}
