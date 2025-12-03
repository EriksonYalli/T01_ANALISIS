import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { ChartCard } from '@/components/charts/ChartCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))', 'hsl(var(--chart-6))'];

export default function Yalllico() {
  const { data, isDataLoaded } = useData();
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  if (!isDataLoaded) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Por favor, cargue datos primero</AlertDescription>
      </Alert>
    );
  }

  const districts = Array.from(new Set(data.map(d => d['5. ¿Cuál es tu distrito donde vives?'])));
  const filteredData = districtFilter === 'all' ? data : data.filter(d => d['5. ¿Cuál es tu distrito donde vives?'] === districtFilter);

  const socialNetworkData = Object.entries(
    filteredData.reduce((acc, item) => {
      const network = item['12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)'];
      acc[network] = (acc[network] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const networkVsType = filteredData.reduce((acc, item) => {
    const network = item['12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)'];
    const type = item['7. ¿En qué tipo de institución te gustaría estudiar?'];
    if (!acc[network]) acc[network] = { network, Publica: 0, Privada: 0 };
    if (type === 'Publica') acc[network].Publica++;
    else if (type === 'Privada') acc[network].Privada++;
    return acc;
  }, {} as Record<string, any>);

  const networkVsDistrict = filteredData.reduce((acc, item) => {
    const network = item['12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)'];
    const district = item['5. ¿Cuál es tu distrito donde vives?'].substring(0, 15);
    if (!acc[network]) acc[network] = { network };
    acc[network][district] = (acc[network][district] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const factorByNetwork = filteredData.reduce((acc, item) => {
    const factor = item['9. ¿Cuál es el factor más importante para tu decisión final? (Selecciona solo uno)'].substring(0, 20);
    const network = item['12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)'];
    if (!acc[factor]) acc[factor] = { factor };
    acc[factor][network] = (acc[factor][network] || 0) + 1;
    return acc;
  }, {} as Record<string, any>);

  const typePublicData = filteredData.filter(d => d['7. ¿En qué tipo de institución te gustaría estudiar?'] === 'Publica');
  const typePrivateData = filteredData.filter(d => d['7. ¿En qué tipo de institución te gustaría estudiar?'] === 'Privada');

  const publicNetworks = Object.entries(
    typePublicData.reduce((acc, item) => {
      const network = item['12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)'];
      acc[network] = (acc[network] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const privateNetworks = Object.entries(
    typePrivateData.reduce((acc, item) => {
      const network = item['12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)'];
      acc[network] = (acc[network] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const resetFilters = () => setDistrictFilter('all');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Marketing y Captación Digital</h2>
          <p className="text-muted-foreground mt-1">Análisis por Yalllico | {filteredData.length} respuestas</p>
        </div>
        <div className="flex gap-2">
          <Select value={districtFilter} onValueChange={setDistrictFilter}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los distritos</SelectItem>
              {districts.map(district => (
                <SelectItem key={district} value={district}>{district}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {districtFilter !== 'all' && (
            <Button variant="outline" onClick={resetFilters}>Resetear filtros</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Redes Sociales Más Utilizadas">
          {socialNetworkData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={socialNetworkData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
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

        <ChartCard title="Red Social vs Tipo de Institución">
          {Object.values(networkVsType).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(networkVsType)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="network" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Publica" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Privada" fill="hsl(var(--chart-3))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Red Social por Distrito">
          {Object.values(networkVsDistrict).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.values(networkVsDistrict).slice(0, 5)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="network" type="category" width={100} />
                <Tooltip />
                <Legend />
                <Bar dataKey="San Vicente" fill={COLORS[0]} stackId="a" />
                <Bar dataKey="San Luis" fill={COLORS[1]} stackId="a" />
                <Bar dataKey="Imperial" fill={COLORS[2]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p>No hay datos para los filtros seleccionados.</p>
              <Button variant="link" onClick={resetFilters}>Resetear filtros</Button>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Factor Decisivo por Red Social">
          {Object.values(factorByNetwork).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={Object.values(factorByNetwork).slice(0, 6)}>
                <PolarGrid />
                <PolarAngleAxis dataKey="factor" />
                <PolarRadiusAxis />
                <Radar name="Tik Tok" dataKey="Tik Tok" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.6} />
                <Radar name="Facebook" dataKey="Facebook" stroke={COLORS[1]} fill={COLORS[1]} fillOpacity={0.6} />
                <Radar name="WhatsApp" dataKey="WhatsApp" stroke={COLORS[2]} fill={COLORS[2]} fillOpacity={0.6} />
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

        <ChartCard title="Tipo de Institución: Pública">
          {publicNetworks.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={publicNetworks}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {publicNetworks.map((entry, index) => (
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

        <ChartCard title="Tipo de Institución: Privada">
          {privateNetworks.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={privateNetworks}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {privateNetworks.map((entry, index) => (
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
      </div>
    </div>
  );
}
