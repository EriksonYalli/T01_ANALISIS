import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { ChartCard } from '@/components/charts/ChartCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

export default function Mauricio() {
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

  // helper to robustly read fields when Excel headers vary slightly
  // normalize: remove diacritics, lowercase, remove non-alnum
  console.log('Filtered Data Sample:', filteredData[0]);
  const normalize = (s: any) =>
    String(s ?? '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

  const getField = (item: any, label: string) => {
    const target = normalize(label);
    for (const k of Object.keys(item || {})) {
      const nk = normalize(k);
      if (nk === target || nk.includes(target) || target.includes(nk)) return item[k];
    }
    return undefined;
  };

  // recompute filteredData using robust key lookup and normalized comparison for values
  const _institutionLabel = '7. ¿En qué tipo de institución te gustaría estudiar?';

  const normFilter = normalize(institutionFilter);
  const filteredDataRobust = institutionFilter === 'all'
    ? data
    : data.filter(d => normalize(getField(d, _institutionLabel)) === normFilter);

  // DEBUG: Log filtered data info
  console.log('📊 Mauricio Page Debug Info:');
  console.log('- Total data records:', data.length);
  console.log('- Institution field label used:', filteredData);
  console.log('- Institution filter:', institutionFilter);
  console.log('- Filtered data count:', filteredDataRobust.length);
  console.log('- Sample record:', filteredDataRobust[0]);
  console.log('- ALL KEYS in first record:', filteredDataRobust[0] ? Object.keys(filteredDataRobust[0]) : 'no data');
  console.log('- Sample institution value:', getField(filteredDataRobust[0], _institutionLabel));
  console.log('- Career UNI field test:', getField(filteredDataRobust[0], '8.¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)'));
  console.log('- Career INST field test:', getField(filteredDataRobust[0], '8.¿En qué carrera de instituto te gustaría estudiar?'));

  // use filteredDataRobust for all charts

  const universityCareers = Object.entries(
    filteredDataRobust
      .filter(item => {
        const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
        console.log('Level field value:', level);
        const career = item['8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)'];
        console.log('Career UNI field value:', career);
        return normalize(level) === normalize('Universidad') && career;
        
      })
      .reduce((acc, item) => {
        const career = item['8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)'];
        if (career) acc[String(career)] = (acc[String(career)] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, value]) => ({ name: name.substring(0, 30), value }));

  console.log('📈 Chart 1 - University Careers:', universityCareers.length, 'records');
  

  const instituteCareers = Object.entries(
    filteredDataRobust
      .filter(item => {
        const level = item['6. ¿Qué nivel de estudios te interesa cursar?'];
        const career = item['8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)'];
        return normalize(level) === normalize('Instituto') && career;
      })
      .reduce((acc, item) => {
        const career = item['8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)'];
        if (career) acc[String(career)] = (acc[String(career)] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, value]) => ({ name: name.substring(0, 30), value }));

  console.log('📈 Chart 2 - Institute Careers:', instituteCareers.length, 'records');

  const careersByGender = filteredDataRobust.reduce((acc, item) => {
    const career = item['8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)'] || item['8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)'];
    const gender = item['3. ¿Cuál es tu género?'];
    if (!career) return acc;
    const careerKey = String(career);
    if (!acc[careerKey]) acc[careerKey] = { career: careerKey.substring(0, 25), Hombre: 0, Mujer: 0 };
    const normGender = normalize(gender);
    if (normGender === normalize('Hombre') || normGender === normalize('Masculino')) acc[careerKey].Hombre++;
    else if (normGender === normalize('Mujer') || normGender === normalize('Femenino')) acc[careerKey].Mujer++;
    return acc;
  }, {} as Record<string, any>);

  console.log('📈 Chart 3 - Careers by Gender:', Object.keys(careersByGender).length, 'unique careers');

  const careersByFactor = filteredDataRobust.reduce((acc, item) => {
    const career = item['8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)'] || item['8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)'];
    const factor = item['9. ¿Cuál es el factor más importante para tu decisión final? (Selecciona solo uno)'];
    if (!career) return acc;
    const key = String(career).substring(0, 25);
    if (!acc[key]) acc[key] = { career: key };
    const factorShort = String(factor || '').substring(0, 20);
    acc[key][factorShort] = (acc[key][factorShort] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  console.log('📈 Chart 4 - Careers by Factor:', Object.keys(careersByFactor).length, 'unique careers');

  // --- New datasets for the missing charts ---
  // 3) Comparación de Carreras Técnicas vs Universitarias (grouped bars)
  const careerCountsByLevel = filteredDataRobust.reduce(
    (acc: Record<string, { career: string; Universidad: number; Instituto: number }>, item: any) => {
      const uniCareer = item['8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)'];
      const instCareer = item['8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)'];
      if (uniCareer) {
        const key = String(uniCareer).substring(0, 25);
        if (!acc[key]) acc[key] = { career: key, Universidad: 0, Instituto: 0 };
        acc[key].Universidad++;
      }
      if (instCareer) {
        const key = String(instCareer).substring(0, 25);
        if (!acc[key]) acc[key] = { career: key, Universidad: 0, Instituto: 0 };
        acc[key].Instituto++;
      }
      return acc;
    },
    {} as Record<string, { career: string; Universidad: number; Instituto: number }>
  );

  // Take top careers by combined count
  const topCombinedCareers = (Object.values(careerCountsByLevel) as Array<{
    career: string;
    Universidad: number;
    Instituto: number;
  }>)
    .sort((a, b) => b.Universidad + b.Instituto - (a.Universidad + a.Instituto))
    .slice(0, 8);

  console.log('📈 Chart 5 - Combined Careers:', topCombinedCareers.length, 'records');

  // 5) Nivel de Estudio vs Oportunidades Laborales
  const isEmploymentFactor = (f: string | undefined) => {
    if (!f) return false;
    const s = f.toLowerCase();
    return s.includes('oportun') || s.includes('emple') || s.includes('trabaj');
  };

  const levels = ['Universidad', 'Instituto', 'Otro'];
  const employmentByLevel = levels.map(level => {
    const count = filteredDataRobust.reduce((acc: number, item: any) => {
      const lvl = item['6. ¿Qué nivel de estudios te interesa cursar?'];
      const factor = item['9. ¿Cuál es el factor más importante para tu decisión final? (Selecciona solo uno)'];
      const matches = isEmploymentFactor(String(factor || ''));
      const normLevel = normalize(lvl);
      const normTarget = normalize(level);
      if (normLevel === normTarget && matches) return acc + 1;
      // if level is 'Otro', count any not equal to Universidad/Instituto
      if (level === 'Otro' && normLevel !== normalize('Universidad') && normLevel !== normalize('Instituto') && matches) return acc + 1;
      return acc;
    }, 0);
    return { level, count };
  });

  console.log('📈 Chart 6 - Employment by Level:', employmentByLevel);

  const resetFilters = () => setInstitutionFilter('all');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Carreras y Factores Decisivos</h2>
          <p className="text-muted-foreground mt-1">Análisis por Mauricio | {filteredData.length} respuestas</p>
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
        <ChartCard title="Top Carreras Universitarias">
          {universityCareers.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={universityCareers} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Top Carreras de Instituto">
          {instituteCareers.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={instituteCareers} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} />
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

        <ChartCard title="Carreras por Género">
          {Object.values(careersByGender).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(careersByGender).slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="career" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Hombre" fill="hsl(var(--chart-3))" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Mujer" fill="hsl(var(--chart-4))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Carreras por Factor Decisivo">
          {Object.values(careersByFactor).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(careersByFactor).slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="career" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Oportunidades para tr" stackId="a" fill={COLORS[0]} />
                <Bar dataKey="Buena reputación de " stackId="a" fill={COLORS[1]} />
                <Bar dataKey="Costo de Matricula/M" stackId="a" fill={COLORS[2]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Comparación Técnicas vs Universitarias">
          {topCombinedCareers.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topCombinedCareers} margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="career" angle={-45} textAnchor="end" height={100} />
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

        <ChartCard title="Nivel de Estudio vs Oportunidades Laborales">
          {employmentByLevel.reduce((s, x) => s + x.count, 0) > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={employmentByLevel} margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill={COLORS[2]} />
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
