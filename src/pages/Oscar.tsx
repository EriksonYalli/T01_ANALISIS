import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { ChartCard } from '@/components/charts/ChartCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

export default function Oscar() {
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

  const institutions = Array.from(new Set(data.map(d => d['1. ¿A qué institución educativa perteneces?'])));
  const filteredData = institutionFilter === 'all' ? data : data.filter(d => d['1. ¿A qué institución educativa perteneces?'] === institutionFilter);

  const ageDistribution = Object.entries(
    filteredData.reduce((acc, item) => {
      const age = item['4. ¿Cuál es tu edad actual?'];
      acc[age] = (acc[age] || 0) + 1;
      return acc;
    }, {} as Record<number, number>)
  )
    .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
    .map(([age, count]) => ({ age: `${age} años`, count }));

  const topDistricts = Object.entries(
    filteredData.reduce((acc, item) => {
      const district = item['5. ¿Cuál es tu distrito donde vives?'];
      acc[district] = (acc[district] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  const ageByDistrict = filteredData.reduce((acc, item) => {
    const district = item['5. ¿Cuál es tu distrito donde vives?'];
    if (!acc[district]) acc[district] = { district, total: 0, count: 0 };
    acc[district].total += item['4. ¿Cuál es tu edad actual?'];
    acc[district].count += 1;
    return acc;
  }, {} as Record<string, any>);

  const avgAgeByDistrict = Object.values(ageByDistrict)
    .map((d: any) => ({ district: d.district, avgAge: (d.total / d.count).toFixed(1) }))
    .sort((a, b) => parseFloat(b.avgAge) - parseFloat(a.avgAge))
    .slice(0, 8);

  const typeByDistrict = filteredData.reduce((acc, item) => {
    const district = item['5. ¿Cuál es tu distrito donde vives?'];
    const type = item['7. ¿En qué tipo de institución te gustaría estudiar?'];
    if (!acc[district]) acc[district] = { district, Publica: 0, Privada: 0 };
    if (type === 'Publica') acc[district].Publica++;
    else if (type === 'Privada') acc[district].Privada++;
    return acc;
  }, {} as Record<string, any>);

  const levelByAge = filteredData.reduce((acc, item) => {
    const age = `${item['4. ¿Cuál es tu edad actual?']} años`;
    const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
    if (!acc[age]) acc[age] = { age };
    acc[age][level] = (acc[age][level] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const resetFilters = () => setInstitutionFilter('all');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Perfil Demográfico y Localización</h2>
          <p className="text-muted-foreground mt-1">Análisis por Oscar | {filteredData.length} respuestas</p>
        </div>
        <div className="flex gap-2">
          <Select value={institutionFilter} onValueChange={setInstitutionFilter}>
            <SelectTrigger className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las instituciones</SelectItem>
              {institutions.map(inst => (
                <SelectItem key={inst} value={inst}>{inst}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {institutionFilter !== 'all' && (
            <Button variant="outline" onClick={resetFilters}>Resetear filtros</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Distribución por Edad">
          {ageDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ageDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="age" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Top 5 Distritos">
          {topDistricts.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topDistricts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Edad Promedio por Distrito">
          {avgAgeByDistrict.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={avgAgeByDistrict}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="district" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgAge" fill="hsl(var(--chart-3))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Tipo de Institución por Distrito">
          {Object.values(typeByDistrict).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(typeByDistrict).slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="district" angle={-45} textAnchor="end" height={100} />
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

        <ChartCard title="Nivel de Estudios Deseado por Edad">
          {Object.values(levelByAge).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(levelByAge)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="age" />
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
