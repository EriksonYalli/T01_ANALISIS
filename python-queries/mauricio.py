import seaborn as sns
import matplotlib.pyplot as plt
import pandas as pd
import numpy as np


def obtener_columna(datos, prefijo):
    """Obtiene el nombre de la columna que comienza con el prefijo dado.

    Si no se encuentra por prefijo, busca por substring (palabra clave) dentro
    de los nombres de columna para mayor tolerancia a variaciones.
    """
    columnas = datos.columns.tolist()
    # Buscar por prefijo exacto primero
    for col in columnas:
        if str(col).startswith(prefijo):
            return col
    # Si no se encontró por prefijo, intentar búsqueda por palabra dentro del nombre
    pref_lower = str(prefijo).lower()
    for col in columnas:
        if pref_lower in str(col).lower():
            return col
    return None

# Configuraciﾃｳn de estilo profesional
sns.set_theme(style='white')
plt.rcParams['figure.facecolor'] = 'white'
plt.rcParams['axes.facecolor'] = '#f8f9fa'
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.size'] = 10

# Leer datos de la encuesta
try:
    df = pd.read_excel('Encuesta de Intereses para Educación Superior_ Toma de Decisionesrespuestas2.xlsx')
except:
    df = pd.read_excel('../Encuesta de Intereses para Educación Superior_ Toma de Decisionesrespuestas2.xlsx')

# Definir columnas específicas según la estructura del Excel
institucion_col = '1. ¿A qué institución educativa perteneces? '
grado_col = '2. ¿En qué grado cursa actualmente sus estudios? '
genero_col = '3. ¿Cuál es tu género?  '
edad_col = '4. ¿Cuál es tu edad actual?'
distrito_col = '5. ¿Cuál es tu distrito donde vives?'
nivel_col = '6. ¿Qué nivel de estudios te interesa cursar?'
tipo_institucion_col = '7.  ¿En qué tipo de institución te gustaría estudiar?'
carrera_univ_col = '8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)'
carrera_inst_col = '8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)'
factor_col = '9. ¿Cuál es el factor más importante para tu decisión final? (Selecciona solo uno)'
mensualidad_col = '10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?'
servicios_col = '11. ¿Cuál de estos servicios extras es el más importante para ti en una universidad o instituto? '
red_social_col = '12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)'

# Crear DataFrames filtrados
df_todas = df.copy()
df_publica = df[df[tipo_institucion_col].str.contains('Pública|pública', na=False, case=False)]
df_privada = df[df[tipo_institucion_col].str.contains('Privada|privada', na=False, case=False)]

# Menú interactivo
print(f"\n📊 TODAS({len(df_todas)}) | PÚBLICAS({len(df_publica)}) | PRIVADAS({len(df_privada)})")
print("Seleccione: 0-Todas | 1-Públicas | 2-Privadas")

try:
    opcion = int(input("Opción: "))
    if opcion == 1:
        df_filtrado = df_publica
        titulo_filtro = "PÚBLICAS"
    elif opcion == 2:
        df_filtrado = df_privada
        titulo_filtro = "PRIVADAS"
    else:
        df_filtrado = df_todas
        titulo_filtro = "TODAS"
except:
    df_filtrado = df_todas
    titulo_filtro = "TODAS"

print(f"\n🎯 Analizando {len(df_filtrado)} estudiantes ({titulo_filtro})...\n")

# GRÁFICO 1: TOP 10 CARRERAS UNIVERSITARIAS
carreras_data = df_filtrado[carrera_univ_col].dropna()
top_carreras = carreras_data.value_counts().head(10)

# Crear gráfico mejorado
fig, ax = plt.subplots(figsize=(14, 8))

# Invertir el orden para que el más popular esté arriba
top_carreras_invertido = top_carreras[::-1]

# Crear barras con degradado azul
colors = ['#5899DA'] * len(top_carreras_invertido)
bars = ax.barh(range(len(top_carreras_invertido)), top_carreras_invertido.values, color=colors, height=0.7, edgecolor='white', linewidth=2)

# Añadir valores dentro de las barras
for i, (idx, value) in enumerate(zip(range(len(top_carreras_invertido)), top_carreras_invertido.values)):
    ax.text(value - 0.5, idx, str(value), va='center', ha='right', 
            fontsize=12, fontweight='bold', color='white')

# Configurar ejes
ax.set_yticks(range(len(top_carreras_invertido)))
ax.set_yticklabels(top_carreras_invertido.index, fontsize=11)
ax.set_xlabel('')
ax.set_xlim(0, max(top_carreras_invertido.values) * 1.1)

# Título con estilo
ax.text(0.5, 1.05, f'📊 Top 10 Carreras Universitarias - {titulo_filtro}', 
        transform=ax.transAxes, fontsize=16, fontweight='bold', 
        ha='center', color='#2c3e50')

# Quitar bordes innecesarios
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
ax.spines['bottom'].set_visible(False)
ax.spines['left'].set_color('#e0e0e0')
ax.tick_params(left=False, bottom=False)
ax.set_xticks([])
ax.grid(axis='x', alpha=0.3, linestyle='--', linewidth=0.5)

plt.tight_layout()
plt.show()


# GRÁFICO 2: CARRERAS DE INSTITUTO POR GÉNERO
carreras_inst_data_genero = df_filtrado[carrera_inst_col].dropna()
if len(carreras_inst_data_genero) > 0:
    top_carreras_inst_genero = carreras_inst_data_genero.value_counts().head(7)
    df_genero = df_filtrado[[carrera_inst_col, genero_col]].dropna()
    df_genero = df_genero[df_genero[carrera_inst_col].isin(top_carreras_inst_genero.index)]
    tabla_genero = pd.crosstab(df_genero[carrera_inst_col], df_genero[genero_col])
    
    # Calcular porcentajes para gráfico 100%
    tabla_genero_pct = tabla_genero.div(tabla_genero.sum(axis=1), axis=0) * 100
    
    # Crear gráfico de barras apiladas 100%
    fig, ax = plt.subplots(figsize=(14, 7))
    
    # Colores profesionales azul y naranja
    colors_genero = ['#5899DA', '#E8743B']
    x_pos = np.arange(len(tabla_genero_pct))
    width = 0.6
    
    # Crear barras apiladas 100% con números exactos
    bottom = np.zeros(len(tabla_genero_pct))
    for idx, genero in enumerate(tabla_genero.columns):
        values_pct = tabla_genero_pct[genero].values
        values_count = tabla_genero[genero].values
        
        bars = ax.bar(x_pos, values_pct, width, bottom=bottom, 
                       label=genero, color=colors_genero[idx], 
                       edgecolor='white', linewidth=2)
        
        # Añadir números exactos dentro de las barras
        for i, (bar, value_pct, value_count) in enumerate(zip(bars, values_pct, values_count)):
            if value_count > 0:
                height = bar.get_height()
                y_pos = bottom[i] + height / 2
                ax.text(bar.get_x() + bar.get_width() / 2, y_pos, 
                       str(int(value_count)), ha='center', va='center', 
                       fontsize=10, fontweight='bold', color='white')
        
        bottom += values_pct
    
    # Configurar ejes
    ax.set_xticks(x_pos)
    ax.set_xticklabels(tabla_genero_pct.index, rotation=35, ha='right', fontsize=10)
    ax.set_ylim(0, 100)
    ax.set_ylabel('')
    ax.set_yticks([0, 25, 50, 75, 100])
    ax.set_yticklabels(['0%', '25%', '50%', '75%', '100%'])
    
    # Título
    ax.text(0.5, 1.05, f'📊 Carreras de Instituto por Género - {titulo_filtro}', 
            transform=ax.transAxes, fontsize=16, fontweight='bold', 
            ha='center', color='#2c3e50')
    
    # Leyenda mejorada
    ax.legend(title='', loc='upper left', frameon=True, fancybox=True, 
              shadow=True, fontsize=11, ncol=2)
    
    # Quitar bordes
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['left'].set_color('#e0e0e0')
    ax.spines['bottom'].set_color('#e0e0e0')
    ax.tick_params(left=False, bottom=False)
    
    # Grid horizontal sutil
    ax.yaxis.grid(True, linestyle='--', alpha=0.3, linewidth=0.5)
    ax.set_axisbelow(True)
    
    plt.tight_layout()
    plt.show()
else:
    print("No hay datos suficientes de carreras de instituto para este análisis")


# GRÁFICO 3: CARRERAS DE INSTITUTO POR FACTOR DECISIVO
carreras_inst_data_factor = df_filtrado[carrera_inst_col].dropna()
if len(carreras_inst_data_factor) > 0:
    top_carreras_inst_factor = carreras_inst_data_factor.value_counts().head(5)
    df_carrera_factor = df_filtrado[[carrera_inst_col, factor_col]].dropna()
    df_carrera_factor = df_carrera_factor[df_carrera_factor[carrera_inst_col].isin(top_carreras_inst_factor.index)]
    tabla_carrera_factor = pd.crosstab(df_carrera_factor[carrera_inst_col], df_carrera_factor[factor_col])
    
    # Crear gráfico de barras apiladas al 100%
    fig, ax = plt.subplots(figsize=(14, 7))
    
    # Calcular porcentajes
    tabla_carrera_factor_pct = tabla_carrera_factor.div(tabla_carrera_factor.sum(axis=1), axis=0) * 100
    
    # Colores para cada factor
    colores_factores = ['#5899DA', '#E8743B', '#19A979', '#ED4A7B', '#945ECF', '#13A4B4']
    x_pos = np.arange(len(tabla_carrera_factor_pct))
    width = 0.6
    
    # Crear barras apiladas al 100%
    bottom = np.zeros(len(tabla_carrera_factor_pct))
    for idx, factor in enumerate(tabla_carrera_factor.columns):
        # Obtener valores originales y porcentajes
        values_pct = tabla_carrera_factor_pct[factor].values
        values_count = tabla_carrera_factor[factor].values
        
        bars = ax.bar(x_pos, values_pct, width, bottom=bottom, 
                       label=factor, color=colores_factores[idx % len(colores_factores)], 
                       edgecolor='white', linewidth=2)
        
        # Añadir números exactos dentro de las barras
        for i, (bar, value_pct, value_count) in enumerate(zip(bars, values_pct, values_count)):
            if value_count > 0:
                height = bar.get_height()
                y_pos = bottom[i] + height / 2
                ax.text(bar.get_x() + bar.get_width() / 2, y_pos, 
                       str(int(value_count)), ha='center', va='center', 
                       fontsize=11, fontweight='bold', color='white')
        
        bottom += values_pct
    
    # Configurar ejes
    ax.set_xticks(x_pos)
    # Usar nombres completos de carreras de instituto
    ax.set_xticklabels(tabla_carrera_factor_pct.index, rotation=35, ha='right', fontsize=10)
    ax.set_ylim(0, 100)
    ax.set_ylabel('')
    
    # Título
    ax.text(0.5, 1.05, f'📊 Carreras de Instituto por Factor Decisivo - {titulo_filtro}', 
            transform=ax.transAxes, fontsize=16, fontweight='bold', 
            ha='center', color='#2c3e50')
    
    # Leyenda fuera del área del gráfico
    ax.legend(title='', bbox_to_anchor=(1.02, 1), loc='upper left', 
              frameon=True, fancybox=True, shadow=True, fontsize=9, ncol=1)
    
    # Quitar bordes
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['left'].set_color('#e0e0e0')
    ax.spines['bottom'].set_color('#e0e0e0')
    ax.tick_params(left=False, bottom=False)
    
    # Grid horizontal sutil
    ax.yaxis.grid(True, linestyle='--', alpha=0.3, linewidth=0.5)
    ax.set_axisbelow(True)
    ax.set_yticks([0, 25, 50, 75, 100])
    ax.set_yticklabels(['0%', '25%', '50%', '75%', '100%'])
    
    plt.tight_layout()
    plt.show()

# ============================================================================
# GRÁFICO 4: NIVEL DE ESTUDIO POR FACTORES DECISIVOS
# ============================================================================
df_nivel = df_filtrado[[nivel_col, factor_col]].dropna()
tabla_nivel = pd.crosstab(df_nivel[nivel_col], df_nivel[factor_col])

# Crear gráfico de barras apiladas mejorado
fig, ax = plt.subplots(figsize=(12, 8))

# Paleta de colores vibrantes
colores = ['#5899DA', '#E8743B', '#19A979', '#ED4A7B', '#945ECF', '#13A4B4', '#F5A623']
x_pos = np.arange(len(tabla_nivel))
width = 0.5

# Crear barras apiladas
bottom = np.zeros(len(tabla_nivel))
for idx, factor in enumerate(tabla_nivel.columns):
    values = tabla_nivel[factor].values
    bars = ax.bar(x_pos, values, width, bottom=bottom, 
                   label=factor, color=colores[idx % len(colores)], 
                   edgecolor='white', linewidth=2)
    
    # Añadir valores dentro de las barras
    for i, (bar, value) in enumerate(zip(bars, values)):
        if value > 2:  # Solo mostrar valores significativos
            height = bar.get_height()
            y_pos = bottom[i] + height / 2
            ax.text(bar.get_x() + bar.get_width() / 2, y_pos, 
                   str(int(value)), ha='center', va='center', 
                   fontsize=11, fontweight='bold', color='white')
    
    bottom += values

# Configurar ejes
ax.set_xticks(x_pos)
ax.set_xticklabels(tabla_nivel.index, fontsize=12, fontweight='bold')
ax.set_ylabel('')

# Título
ax.text(0.5, 1.05, f'📚 Nivel de Estudio por Factores Decisivos - {titulo_filtro}', 
        transform=ax.transAxes, fontsize=16, fontweight='bold', 
        ha='center', color='#2c3e50')

# Leyenda mejorada fuera del grﾃ｡fico
ax.legend(title='Factor Decisivo', title_fontsize=11, fontsize=9, 
          bbox_to_anchor=(1.05, 1), loc='upper left', frameon=True,
          fancybox=True, shadow=True)

# Quitar bordes
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
ax.spines['left'].set_color('#e0e0e0')
ax.spines['bottom'].set_color('#e0e0e0')
ax.tick_params(left=False, bottom=False)

# Grid sutil
ax.yaxis.grid(True, linestyle='--', alpha=0.3, linewidth=0.5)
ax.set_axisbelow(True)

plt.tight_layout()
plt.show()


# ============================================================================
# GRÁFICO 5: TOP 10 CARRERAS DE INSTITUTO
# ============================================================================
carreras_inst_data = df_filtrado[carrera_inst_col].dropna()

if len(carreras_inst_data) > 0:
    top_carreras_inst = carreras_inst_data.value_counts().head(10)
    
    # Crear gráfico mejorado
    fig, ax = plt.subplots(figsize=(14, 8))
    
    # Invertir el orden para que el más popular esté arriba
    top_carreras_inst_invertido = top_carreras_inst[::-1]
    
    # Crear barras con color morado
    colors = ['#945ECF'] * len(top_carreras_inst_invertido)
    bars = ax.barh(range(len(top_carreras_inst_invertido)), top_carreras_inst_invertido.values, 
                    color=colors, height=0.7, edgecolor='white', linewidth=2)
    
    # Añadir valores dentro de las barras
    for i, (idx, value) in enumerate(zip(range(len(top_carreras_inst_invertido)), top_carreras_inst_invertido.values)):
        ax.text(value - 0.3, idx, str(value), va='center', ha='right', 
                fontsize=12, fontweight='bold', color='white')
    
    # Configurar ejes
    ax.set_yticks(range(len(top_carreras_inst_invertido)))
    ax.set_yticklabels(top_carreras_inst_invertido.index, fontsize=11)
    ax.set_xlabel('')
    ax.set_xlim(0, max(top_carreras_inst_invertido.values) * 1.15)
    
    # Título
    ax.text(0.5, 1.05, f'📊 Top 10 Carreras de Instituto - {titulo_filtro}', 
            transform=ax.transAxes, fontsize=16, fontweight='bold', 
            ha='center', color='#2c3e50')
    
    # Quitar bordes
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['bottom'].set_visible(False)
    ax.spines['left'].set_color('#e0e0e0')
    ax.tick_params(left=False, bottom=False)
    ax.set_xticks([])
    ax.grid(axis='x', alpha=0.3, linestyle='--', linewidth=0.5)
    
    plt.tight_layout()
    plt.show()


# RESUMEN FINAL
print("\n" + "=" * 80)
print(f"📊 RESUMEN - {titulo_filtro} ({len(df_filtrado)} estudiantes)")
print("=" * 80)

if len(carreras_data) > 0:
    print(f"🏆 Top Universidad: {top_carreras.index[0]} ({top_carreras.values[0]} estudiantes)")

if len(carreras_inst_data) > 0:
    print(f"🏆 Top Instituto: {top_carreras_inst.index[0]} ({top_carreras_inst.values[0]} estudiantes)")

factor_dist = df_filtrado[factor_col].value_counts()
if len(factor_dist) > 0:
    print(f"⭐ Factor clave: {factor_dist.index[0]} ({factor_dist.values[0]})")

print("=" * 80 + "\n")
