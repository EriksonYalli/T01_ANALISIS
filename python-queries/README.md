# Proyecto de Análisis de Datos - Encuesta de Educación Superior 📊

## Descripción
Este proyecto contiene análisis de datos de la encuesta "Intereses para Educación Superior: Toma de Decisiones" utilizando Pandas y NumPy.

Cada integrante del equipo se enfoca en un área específica del análisis:

## ✨ Características Principales

- ✅ **Filtros Interactivos**: Cada análisis incluye filtros dinámicos para segmentar los datos
- ✅ **Visualización en Consola**: Gráficos de barras ASCII y tablas formateadas
- ✅ **Estadísticas Detalladas**: Análisis descriptivos con pandas y numpy
- ✅ **Múltiples Perspectivas**: 5 análisis complementarios del mismo dataset
- ✅ **Fácil de Usar**: Interfaz interactiva de menú en consola

## Instalación

### 1. Instalar dependencias
```bash
pip install -r requirements.txt
```

### 2. Asegúrate de tener el archivo de datos
El archivo Excel debe estar en la carpeta raíz del proyecto:
```
Encuesta de Intereses para Educación Superior_ Toma de Decisiones (respuestas).xlsx
```

## Uso
Ejecutar cada archivo individualmente desde la carpeta `python-queries`:

```bash
cd python-queries
python mauricio.py
python lorenzo.py
python oscar.py
python williams.py
python yallico.py
```

## Análisis por Integrante

### 📊 Mauricio - Carreras y Factores Decisivos
**Archivo:** `mauricio.py`  
**Filtro:** Tipo de Institución (Pública/Privada)

Analiza las preferencias de carreras universitarias y técnicas:
- Top 10 carreras universitarias más populares
- Top 10 carreras de instituto más populares
- Distribución de carreras por género
- Factores decisivos más importantes
- Comparación entre carreras técnicas vs universitarias
- Nivel de estudio vs oportunidades laborales

**Ejemplo de uso:**
```bash
python mauricio.py
# Selecciona: 0 para todos, 1 para Privada, 2 para Pública
```

### 💰 Lorenzo - Presupuesto y Servicios Adicionales
**Archivo:** `lorenzo.py`  
**Filtro:** Tipo de Institución (Pública/Privada)

Examina aspectos económicos y servicios valorados:
- Distribución de presupuesto mensual
- Servicios extra más valorados
- Relación entre servicios y presupuesto
- Presupuesto vs tipo de institución
- Factor decisivo vs presupuesto
- Servicios extra vs nivel de estudios

**Ejemplo de uso:**
```bash
python lorenzo.py
# Selecciona: 0 para todos, 1 para Privada, 2 para Pública
```

### 📍 Oscar - Perfil Demográfico y Localización
**Archivo:** `oscar.py`  
**Filtro:** Institución Educativa de procedencia

Estudia el perfil demográfico de los encuestados:
- Distribución por edad
- Top 10 distritos con más estudiantes
- Edad promedio por distrito
- Tipo de institución por distrito
- Nivel de estudios deseado por edad
- Instituciones educativas de procedencia

**Ejemplo de uso:**
```bash
python oscar.py
# Selecciona: 0 para todos, 1-N para una institución específica
```

### 🎓 Williams - Nivel de Estudios e Institución
**Archivo:** `williams.py`  
**Filtros:** Género (Hombre/Mujer) + Nivel de Estudios (Universidad/Instituto)

Analiza preferencias de nivel educativo:
- Nivel de estudios deseado (Universidad/Instituto)
- Tipo de institución preferida (Pública/Privada)
- Nivel vs tipo de institución
- Nivel vs presupuesto mensual
- Tipo de institución vs factor decisivo
- Nivel de estudios por distrito y género

**Ejemplo de uso:**
```bash
python williams.py
# Primer filtro - Género: 0 todos, 1 Hombre, 2 Mujer
# Segundo filtro - Nivel: 0 todos, 1 Instituto, 2 Universidad
```

### 📱 Yallico - Marketing y Captación Digital
**Archivo:** `yallico.py`  
**Filtro:** Distrito (Top 10 distritos con más registros)

Investiga canales digitales y estrategias de marketing:
- Redes sociales más utilizadas
- Red social vs tipo de institución
- Red social por distrito
- Factor decisivo por red social
- Comparación pública vs privada
- Segmentación por edad y nivel de estudios
- Recomendaciones de marketing

**Ejemplo de uso:**
```bash
python yallico.py
# Selecciona: 0 para todos, 1-10 para un distrito específico
```

## Características Técnicas

### Bibliotecas Utilizadas
- **Pandas**: Análisis y manipulación de datos
- **NumPy**: Operaciones numéricas y estadísticas
- **openpyxl**: Lectura de archivos Excel (instalado con pandas)

### Funcionalidades Implementadas
- ✅ **Filtros Interactivos**: Menús de selección en consola para segmentar datos
- ✅ **Lectura Inteligente**: Búsqueda automática de columnas (manejo de variaciones en nombres)
- ✅ **Filtrado y agrupación**: groupby, crosstabs, filtros múltiples
- ✅ **Estadísticas descriptivas**: mean, median, std, value_counts
- ✅ **Visualización en consola**: Barras ASCII, tablas formateadas
- ✅ **Cálculos automáticos**: Porcentajes, top N, agregaciones
- ✅ **Manejo robusto**: Control de valores nulos, excepciones, validación de entrada

### Filtros Disponibles por Script

| Script | Filtros | Descripción |
|--------|---------|-------------|
| `mauricio.py` | Tipo de Institución | Filtra por Pública/Privada |
| `lorenzo.py` | Tipo de Institución | Filtra por Pública/Privada |
| `oscar.py` | Institución Educativa | Filtra por institución de procedencia |
| `williams.py` | Género + Nivel | Doble filtro: Hombre/Mujer + Universidad/Instituto |
| `yallico.py` | Distrito | Filtra por distrito (Top 10) |

## Estructura del Proyecto
```
T01_ANALISIS/
├── python-queries/
│   ├── mauricio.py       # Análisis de carreras
│   ├── lorenzo.py        # Análisis de presupuesto
│   ├── oscar.py          # Análisis demográfico
│   ├── williams.py       # Análisis de instituciones
│   ├── yallico.py        # Análisis de marketing
│   ├── requirements.txt  # Dependencias
│   └── README.md         # Este archivo
└── Encuesta de Intereses... .xlsx  # Datos (en raíz)
```

## Requisitos del Sistema
- Python 3.7 o superior
- pip (gestor de paquetes de Python)
- Sistema operativo: Windows, Linux o macOS

## Autor
Equipo de Análisis - INN
- Mauricio
- Lorenzo
- Oscar
- Williams
- Yallico
