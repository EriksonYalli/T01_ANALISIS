import { useState } from 'react';
import * as ExcelJS from 'exceljs';
import type { Cell, Row } from 'exceljs';
import { Button } from '@/components/ui/button';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { useData, SurveyData } from '@/contexts/DataContext';
import { toast } from 'sonner';

export const FileUpload = () => {
  const [fileName, setFileName] = useState<string>('');
  const { setData } = useData();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(arrayBuffer);
        const worksheet = workbook.worksheets[0];

        // convert worksheet to array of objects using header row
        const headerRow = worksheet.getRow(1);
        const headers: string[] = [];
        headerRow.eachCell((cell: Cell, colNumber: number) => {
          let headerValue = cell.value;
          if (headerValue && typeof headerValue === 'object' && 'richText' in headerValue) {
            headerValue = headerValue.richText.map((r: any) => r.text).join('');
          }
          // Limpieza profunda de espacios, tildes y caracteres ocultos
          headers[colNumber - 1] = String(headerValue ?? '')
            .replace(/\s+/g, ' ')      // Normaliza espacios múltiples
            .replace(/\u00A0/g, ' ')   // Reemplaza espacios invisibles
            .trim();
        });


        const jsonData: any[] = [];
        worksheet.eachRow((row: Row, rowNumber: number) => {
          if (rowNumber === 1) return; // skip header
          const obj: Record<string, any> = {};
          row.eachCell((cell: Cell, colNumber: number) => {
            const key = headers[colNumber - 1] ?? `col_${colNumber}`;
            let value: any = cell.value;
            // ExcelJS cell values can be objects for rich text, dates, etc.
            if (value && typeof value === 'object') {
              if ('text' in value) value = (value as any).text;
              else if ('richText' in value) value = (value as any).richText.map((r: any) => r.text).join('');
              else if ('result' in value) value = (value as any).result;
            }
            obj[key] = String(value ?? '').replace(/\u00A0/g, ' ').trim();

            obj[key] = value;
          });
          jsonData.push(obj);
        });

        // helper to normalize header keys and find best match in case of small differences
        const normalize = (s: string | undefined) =>
          String(s ?? '')
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '')
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '');

        const findValue = (rowObj: any, targetHeader: string) => {
          const target = normalize(targetHeader);
          const keys = Object.keys(rowObj);
          // exact normalized match
          for (const k of keys) {
            if (normalize(k) === target) return rowObj[k];
          }
          // partial match (contains)
          for (const k of keys) {
            const nk = normalize(k);
            if (nk.includes(target) || target.includes(nk)) return rowObj[k];
          }
          return undefined;
        };


        const parsedData: SurveyData[] = jsonData.map((row: any, index: number) => {
          const marcaTemporal = findValue(row, 'Marca temporal') || '';
          const institucion = findValue(row, '1. ¿A qué institución educativa perteneces?') || 'Sin respuesta';
          const nivel = findValue(row, '6. ¿Qué nivel de estudios te interesa cursar?') || 'Sin respuesta';
          const tipoInstitucion = findValue(row, '7. ¿En qué tipo de institución te gustaría estudiar?') || 'Sin respuesta';
          const carreraUni = findValue(row, '8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)') || '';
          const carreraInst = findValue(row, '8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)') || '';

          // 🔍 DEPURACIÓN: ver qué se está leyendo realmente
          console.group(`Fila ${index + 1}`);
          console.log('Marca temporal:', marcaTemporal);
          console.log('Institución educativa:', institucion);
          console.log('Nivel de estudios:', nivel);
          console.log('Tipo de institución:', tipoInstitucion);
          console.log('Carrera universitaria:', carreraUni);
          console.log('Carrera instituto:', carreraInst);
          console.groupEnd();

          return {
            'Marca temporal': marcaTemporal,
            '1. ¿A qué institución educativa perteneces?': institucion,
            '2. ¿En qué grado cursa actualmente sus estudios?': findValue(row, '2. ¿En qué grado cursa actualmente sus estudios?') || 'Sin respuesta',
            '3. ¿Cuál es tu género?': findValue(row, '3. ¿Cuál es tu género?') || 'Sin respuesta',
            '4. ¿Cuál es tu edad actual?': parseInt(String(findValue(row, '4. ¿Cuál es tu edad actual?') || '0')) || 0,
            '5. ¿Cuál es tu distrito donde vives?': findValue(row, '5. ¿Cuál es tu distrito donde vives?') || 'Sin respuesta',
            '6. ¿Qué nivel de estudios te interesa cursar?': nivel,
            '7. ¿En qué tipo de institución te gustaría estudiar?': tipoInstitucion,
            '8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)': carreraUni,
            '8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)': carreraInst,
            '9. ¿Cuál es el factor más importante para tu decisión final? (Selecciona solo uno)': findValue(row, '9. ¿Cuál es el factor más importante para tu decisión final?') || 'Sin respuesta',
            '10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?': findValue(row, '10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?') || 'Sin respuesta',
            '11. ¿Cuál de estos servicios extras es el más importante para ti en una universidad o instituto? ': findValue(row, '11. ¿Cuál de estos servicios extras es el más importante para ti en una universidad o instituto?') || 'Sin respuesta',
            '12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)': (findValue(row, '12. ¿Qué red social utilizas con más frecuencia?') || '')?.replace('WhatpsApp', 'WhatsApp') || 'Sin respuesta',
          };
        });



        // expose some debug info for quick inspection in browser console
        try {
          (window as any).__PARSED_HEADERS = headers;
          (window as any).__PARSED_SAMPLE = parsedData[0] ?? null;
        } catch (e) {
          // ignore if environment prevents window writes
        }

        console.debug('Parsed headers:', headers);
        console.debug('First parsed row sample:', parsedData[0]);

        setData(parsedData);
        toast.success(`Successfully loaded ${parsedData.length} survey responses`);
        console.log(`✅ Loaded ${parsedData} survey responses from ${file.name}`);
      } catch (error) {
        console.error('Error parsing file:', error);
        toast.error('Error parsing Excel file. Please check the format.');
      }
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="flex items-center gap-3">
      <input
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileUpload}
        className="hidden"
        id="file-upload"
      />
      <label htmlFor="file-upload">
        <Button asChild>
          <span className="cursor-pointer">
            <Upload className="mr-2 h-4 w-4" />
            Upload Excel Dataset
          </span>
        </Button>
      </label>
      {fileName && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileSpreadsheet className="h-4 w-4" />
          <span>{fileName}</span>
        </div>
      )}
    </div>
  );
};
