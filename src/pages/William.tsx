import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { ChartCard } from '@/components/charts/ChartCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function William() {
  const { data, isDataLoaded } = useData();
  const [genderFilter, setGenderFilter] = useState<string>('all');
  const [studyLevelFilter, setStudyLevelFilter] = useState<string>('all');

  if (!isDataLoaded) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Por favor, cargue datos primero</AlertDescription>
      </Alert>
    );
  }

  const filteredData = genderFilter === 'all' 
    ? (studyLevelFilter === 'all' ? data : data.filter(d => d['6. ¿Qué nivel de estudios te interesa cursar?'] === studyLevelFilter))
    : (studyLevelFilter === 'all' 
        ? data.filter(d => d['3. ¿Cuál es tu género?'] === genderFilter)
        : data.filter(d => d['3. ¿Cuál es tu género?'] === genderFilter && d['6. ¿Qué nivel de estudios te interesa cursar?'] === studyLevelFilter)
      );

  const studyLevelData = Object.entries(
    filteredData.reduce((acc, item) => {
      const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const institutionTypeData = Object.entries(
    filteredData.reduce((acc, item) => {
      const type = item['7. ¿En qué tipo de institución te gustaría estudiar?'];
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const levelVsType = filteredData.reduce((acc, item) => {
    const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
    const type = item['7. ¿En qué tipo de institución te gustaría estudiar?'];
    const key = level;
    if (!acc[key]) acc[key] = { level: key, Publica: 0, Privada: 0 };
    if (type === 'Publica') acc[key].Publica++;
    else if (type === 'Privada') acc[key].Privada++;
    return acc;
  }, {} as Record<string, any>);

  const levelVsBudget = filteredData.reduce((acc, item) => {
    const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
    const budget = item['10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?'];
    if (!acc[level]) acc[level] = { level };
    acc[level][budget] = (acc[level][budget] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const typeVsFactor = filteredData.reduce((acc, item) => {
    const type = item['7. ¿En qué tipo de institución te gustaría estudiar?'];
    const factor = item['9. ¿Cuál es el factor más importante para tu decisión final? (Selecciona solo uno)'];
    if (!acc[factor]) acc[factor] = { factor: factor.substring(0, 30) };
    acc[factor][type] = (acc[factor][type] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const levelVsDistrict = filteredData.reduce((acc, item) => {
    const district = item['5. ¿Cuál es tu distrito donde vives?'];
    const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
    if (!acc[district]) acc[district] = { district };
    acc[district][level] = (acc[district][level] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const resetFilters = () => {
    setGenderFilter('all');
    setStudyLevelFilter('all');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Nivel de Estudios e Institución</h2>
          <p className="text-muted-foreground mt-1">Análisis por William | {filteredData.length} respuestas</p>
        </div>
        <div className="flex gap-2">
          <Select value={genderFilter} onValueChange={setGenderFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por género" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los géneros</SelectItem>
              <SelectItem value="Hombre">Hombre</SelectItem>
              <SelectItem value="Mujer">Mujer</SelectItem>
            </SelectContent>
          </Select>
          <Select value={studyLevelFilter} onValueChange={setStudyLevelFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por nivel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los niveles</SelectItem>
              <SelectItem value="Universidad">Universidad</SelectItem>
              <SelectItem value="Instituto">Instituto</SelectItem>
            </SelectContent>
          </Select>
          {(genderFilter !== 'all' || studyLevelFilter !== 'all') && (
            <Button variant="outline" onClick={resetFilters}>Resetear filtros</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Nivel de Estudios Deseado">
          {studyLevelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={studyLevelData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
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
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Tipo de Institución Preferida">
          {institutionTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={institutionTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Nivel de Estudios vs Tipo de Institución">
          {Object.values(levelVsType).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(levelVsType)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Publica" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Privada" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Nivel de Estudios vs Presupuesto Mensual">
          {Object.values(levelVsBudget).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(levelVsBudget)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Menos de S/500" stackId="a" fill={COLORS[0]} />
                <Bar dataKey="S/500 - S/1000" stackId="a" fill={COLORS[1]} />
                <Bar dataKey="S/1000 - S/2000" stackId="a" fill={COLORS[2]} />
                <Bar dataKey="Más de S/2000" stackId="a" fill={COLORS[3]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Tipo de Institución vs Factor Decisivo">
          {Object.values(typeVsFactor).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={Object.values(typeVsFactor).slice(0, 6)}>
                <PolarGrid />
                <PolarAngleAxis dataKey="factor" />
                <PolarRadiusAxis />
                <Radar name="Publica" dataKey="Publica" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.6} />
                <Radar name="Privada" dataKey="Privada" stroke="hsl(var(--chart-2))" fill="hsl(var(--chart-2))" fillOpacity={0.6} />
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

        <ChartCard title="Nivel de Estudios por Distrito">
          {Object.values(levelVsDistrict).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(levelVsDistrict).slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="district" type="category" width={100} />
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
