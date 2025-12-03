import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { ChartCard } from '@/components/charts/ChartCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function Lorenzo() {
  const { data, isDataLoaded } = useData();
  const [institutionFilter, setInstitutionFilter] = useState<string>('all');

  if (!isDataLoaded) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Por favor, cargue datos primero</AlertDescription>
      </Alert>
    );
  }

  const filteredData = institutionFilter === 'all' ? data : data.filter(d => d['7. ¿En qué tipo de institución te gustaría estudiar?'] === institutionFilter);

  const budgetData = Object.entries(
    filteredData.reduce((acc, item) => {
      const budget = item['10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?'];
      acc[budget] = (acc[budget] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const servicesData = Object.entries(
    filteredData.reduce((acc, item) => {
      const service = item['11. ¿Cuál de estos servicios extras es el más importante para ti en una universidad o instituto? '];
      acc[service] = (acc[service] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name: name.substring(0, 25), value }));

  const servicesByBudget = filteredData.reduce((acc, item) => {
    const service = item['11. ¿Cuál de estos servicios extras es el más importante para ti en una universidad o instituto? '].substring(0, 20);
    const budget = item['10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?'];
    if (!acc[service]) acc[service] = { service };
    acc[service][budget] = (acc[service][budget] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const budgetVsType = filteredData.reduce((acc, item) => {
    const budget = item['10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?'];
    const type = item['7. ¿En qué tipo de institución te gustaría estudiar?'];
    if (!acc[budget]) acc[budget] = { budget, Publica: 0, Privada: 0 };
    if (type === 'Publica') acc[budget].Publica++;
    else if (type === 'Privada') acc[budget].Privada++;
    return acc;
  }, {} as Record<string, any>);

  const factorVsBudget = filteredData.reduce((acc, item) => {
    const factor = item['9. ¿Cuál es el factor más importante para tu decisión final? (Selecciona solo uno)'];
    const budget = item['10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?'];
    if (!acc[factor]) acc[factor] = { factor: factor.substring(0, 30) };
    acc[factor][budget] = (acc[factor][budget] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const servicesVsLevel = filteredData.reduce((acc, item) => {
    const service = item['11. ¿Cuál de estos servicios extras es el más importante para ti en una universidad o instituto? '].substring(0, 20);
    const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
    if (!acc[service]) acc[service] = { service };
    acc[service][level] = (acc[service][level] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const resetFilters = () => setInstitutionFilter('all');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Presupuesto y Servicios Adicionales</h2>
          <p className="text-muted-foreground mt-1">Análisis por Lorenzo | {filteredData.length} respuestas</p>
        </div>
        <div className="flex gap-2">
          <Select value={institutionFilter} onValueChange={setInstitutionFilter}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las instituciones</SelectItem>
              <SelectItem value="Publica">Pública</SelectItem>
              <SelectItem value="Privada">Privada</SelectItem>
            </SelectContent>
          </Select>
          {institutionFilter !== 'all' && (
            <Button variant="outline" onClick={resetFilters}>Resetear filtros</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Distribución de Presupuesto Mensual">
          {budgetData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-20} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Servicios Extra Más Valorados">
          {servicesData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={servicesData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${percent > 0.1 ? name : ''}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {servicesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Servicios por Presupuesto">
          {Object.values(servicesByBudget).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(servicesByBudget).slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="service" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Menos de S/500" fill={COLORS[0]} />
                <Bar dataKey="S/500 - S/1000" fill={COLORS[1]} />
                <Bar dataKey="S/1000 - S/2000" fill={COLORS[2]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Presupuesto vs Tipo de Institución">
          {Object.values(budgetVsType).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(budgetVsType)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="budget" angle={-20} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Publica" stackId="a" fill="hsl(var(--chart-1))" />
                <Bar dataKey="Privada" stackId="a" fill="hsl(var(--chart-2))" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Factor Decisivo vs Presupuesto">
          {Object.values(factorVsBudget).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={Object.values(factorVsBudget).slice(0, 6)}>
                <PolarGrid />
                <PolarAngleAxis dataKey="factor" />
                <PolarRadiusAxis />
                <Radar name="Menos de S/500" dataKey="Menos de S/500" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.6} />
                <Radar name="S/500 - S/1000" dataKey="S/500 - S/1000" stroke={COLORS[1]} fill={COLORS[1]} fillOpacity={0.6} />
                <Tooltip />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Servicios Extra vs Nivel de Estudios">
          {Object.values(servicesVsLevel).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(servicesVsLevel).slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="service" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Universidad" fill={COLORS[0]} />
                <Bar dataKey="Instituto" fill={COLORS[1]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}
