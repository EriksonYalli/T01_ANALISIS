import argparse
import numpy as np
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

def obtener_columna(datos, prefijo):
    """Obtiene el nombre de la columna que comienza con el prefijo dado."""
    columnas = datos.columns.tolist()
    for col in columnas:
        if str(col).startswith(prefijo):
            return col
    return None

def mostrar_menu(opciones, titulo):
    """Muestra un menú con las opciones dadas y retorna la selección."""
    print(f"\n{titulo}")
    print("-" * len(titulo))
    for i, opcion in enumerate(opciones, 1):
        print(f"{i}. {opcion}")
    
    while True:
        try:
            seleccion = int(input("\nSelecciona una opción (número): "))
            if 1 <= seleccion <= len(opciones):
                return opciones[seleccion - 1]
        except ValueError:
            pass
        print("⚠ Por favor, ingresa un número válido")

def imprimir_tabla_nombre(tabla, titulo):
    """Imprime tablas con encabezado claro y formato razonable para consola."""
    print(f"\n{titulo}")
    print("-" * len(titulo))
    try:
        print(tabla.to_string())
    except Exception:
        # fallback si no es un DataFrame
        print(str(tabla))

def aplicar_filtro(datos, columna, valor, nombre_filtro):
    """Filtra los datos según el valor seleccionado en la columna dada."""
    if valor == "Todas":
        print(f"\n✓ Mostrando datos para todas las opciones")
        return datos
    
    datos_filtrados = datos[datos[columna] == valor]
    print(f"\n✓ Filtrando por {nombre_filtro}: {valor}")
    print(f"  Registros seleccionados: {len(datos_filtrados)}")
    return datos_filtrados

# 🔧 Configuración para mostrar el contenido completo de las tablas
pd.set_option("display.max_columns", None)
pd.set_option("display.max_rows", None)
pd.set_option("display.width", 0)
pd.set_option("display.max_colwidth", None)

# 🔧 Configuración estética de Seaborn
sns.set(style="whitegrid")

def analisis_presupuesto_servicios():
    """
    ANÁLISIS DE PRESUPUESTO Y SERVICIOS ADICIONALES CON GRÁFICOS
    Inspirado en el curso 'Introducción a la visualización de datos con Seaborn' (DataCamp)
    """
    print("=" * 70)
    print("ANÁLISIS LORENZO - Presupuesto y Servicios Adicionales")
    print("=" * 70)

    # ------------------------------------------------------------------
    # PASO 1: Cargar los datos desde el archivo Excel
    # ------------------------------------------------------------------
    try:
        datos = pd.read_excel(
            "../Encuesta de Intereses para Educación Superior_ Toma de Decisiones (respuestas).xlsx"
        )
        print(f"\n✓ Datos cargados exitosamente: {len(datos)} registros")
    except FileNotFoundError:
        print("\n✗ Error: Archivo de datos no encontrado")
        print("Asegúrate de que el archivo Excel esté en la carpeta raíz del proyecto")
        return

    # Mostrar resumen básico de columnas útiles
    print("\nResumen de columnas detectadas:")
    for pref in ["6.", "7.", "9.", "10.", "11."]:
        col = obtener_columna(datos, pref)
        print(f" - Prefijo '{pref}': {col}")

    # ------------------------------------------------------------------
    # PASO 2: Aplicar filtro interactivo por tipo de institución
    # ------------------------------------------------------------------
    columna_tipo_inst = obtener_columna(datos, "7.")
    if columna_tipo_inst is None:
        print("\n✗ No se encontró la columna de tipo de institución (prefijo '7.')")
        return
    opciones_tipo = ["Todas"] + sorted(datos[columna_tipo_inst].dropna().unique().tolist())

    # Si se solicita ejecución automática (por argumento), seleccionar 'Todas' de forma silenciosa
    auto_flag = getattr(analisis_presupuesto_servicios, "auto", False)
    if auto_flag:
        filtro_seleccionado = "Todas" if "Todas" in opciones_tipo else opciones_tipo[0]
        print(f"\nModo automático: seleccionando filtro -> {filtro_seleccionado}")
    else:
        filtro_seleccionado = mostrar_menu(opciones_tipo, "🎓 FILTRAR POR TIPO DE INSTITUCIÓN")

    datos = aplicar_filtro(datos, columna_tipo_inst, filtro_seleccionado, "Tipo de institución")

    # ------------------------------------------------------------------
    # ANÁLISIS 1: Distribución de Presupuesto Mensual
    # ------------------------------------------------------------------
    columna_presupuesto = obtener_columna(datos, "10.")
    plt.figure(figsize=(10,6))
    sns.countplot(
        data=datos,
        x=columna_presupuesto,
        order=datos[columna_presupuesto].value_counts().index,
        palette="viridis"
    )
    plt.title("Distribución de Presupuesto Mensual")  # Cap. 2: Gráficos categóricos
    plt.xlabel("Rango de Presupuesto")
    plt.ylabel("Cantidad de Respuestas")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.show()

    # ------------------------------------------------------------------
    # ANÁLISIS 2: Servicios Extra Más Valorados
    # ------------------------------------------------------------------
    columna_servicios = obtener_columna(datos, "11.")
    if columna_servicios is None:
        print("\n✗ No se encontró la columna de servicios (prefijo '11.')")
    else:
        # Gráfico de pastel: porcentajes de servicios más valorados
        counts = datos[columna_servicios].value_counts()
        print(f"\nTop 10 servicios por recuento:\n{counts.head(10).to_string()}")
        plt.figure(figsize=(8,8))
        # usar pandas plotting para pastel con colormap
        try:
            counts.plot.pie(autopct='%1.1f%%', startangle=90, colormap='magma')
        except Exception:
            # fallback a matplotlib puro
            plt.pie(counts.values, labels=counts.index, autopct='%1.1f%%', startangle=90)
        plt.title("Servicios Extra Más Valorados")
        plt.ylabel("")
        plt.axis('equal')
        plt.tight_layout()
        plt.show()

    # ------------------------------------------------------------------
    # ANÁLISIS 3: Servicios por Presupuesto (tabla cruzada)
    # ------------------------------------------------------------------
    tabla_servicios_presupuesto = pd.crosstab(datos[columna_servicios], datos[columna_presupuesto])
    imprimir_tabla_nombre(tabla_servicios_presupuesto, "Tabla Servicios Extra por Rango de Presupuesto:")

    tabla_servicios_presupuesto.plot(
        kind="bar",
        figsize=(12,6),
        colormap="coolwarm"
    )
    plt.title("Servicios Extra por Presupuesto")  # Cap. 4: Tablas cruzadas
    plt.xlabel("Servicio Extra")
    plt.ylabel("Cantidad")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.show()

    # ------------------------------------------------------------------
    # ANÁLISIS 4: Presupuesto vs Tipo de Institución
    # ------------------------------------------------------------------
    tabla_presupuesto_tipo = pd.crosstab(datos[columna_presupuesto], datos[columna_tipo_inst])
    imprimir_tabla_nombre(tabla_presupuesto_tipo, "Tabla Presupuesto vs Tipo de Institución:")

    tabla_presupuesto_tipo.plot(
        kind="bar",
        figsize=(10,6),
        colormap="Spectral"
    )
    plt.title("Presupuesto vs Tipo de Institución")  # Cap. 4
    plt.xlabel("Rango de Presupuesto")
    plt.ylabel("Cantidad")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.show()

    # ------------------------------------------------------------------
    # ANÁLISIS 5: Factor Decisivo vs Presupuesto (Top 5)
    # ------------------------------------------------------------------
    columna_factor = obtener_columna(datos, "9.")
    top_5_factores = datos[columna_factor].value_counts().head(5).index
    datos_top = datos[datos[columna_factor].isin(top_5_factores)]
    tabla_factor_presupuesto = pd.crosstab(datos_top[columna_factor], datos_top[columna_presupuesto])
    imprimir_tabla_nombre(tabla_factor_presupuesto, "Tabla Top 5 Factores Decisivos vs Presupuesto:")

    tabla_factor_presupuesto.plot(
        kind="bar",
        figsize=(10,6),
        colormap="coolwarm"
    )
    plt.title("Top 5 Factores Decisivos vs Presupuesto")  # Cap. 4
    plt.xlabel("Factor Decisivo")
    plt.ylabel("Cantidad")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.show()

    # ------------------------------------------------------------------
    # ANÁLISIS 6: Servicios Extra vs Nivel de Estudios
    # ------------------------------------------------------------------
    columna_nivel = obtener_columna(datos, "6.")
    tabla_servicios_nivel = pd.crosstab(datos[columna_servicios], datos[columna_nivel])
    imprimir_tabla_nombre(tabla_servicios_nivel, "Tabla Servicios Extra vs Nivel de Estudios:")

    tabla_servicios_nivel.plot(
        kind="bar",
        figsize=(12,6),
        colormap="plasma"
    )
    plt.title("Servicios Extra vs Nivel de Estudios")  # Cap. 4
    plt.xlabel("Servicio Extra")
    plt.ylabel("Cantidad")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.show()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Análisis de presupuesto y servicios")
    parser.add_argument("--auto", action="store_true", help="Ejecutar en modo no interactivo (selecciona 'Todas')")
    args = parser.parse_args()

    # inyectar flag en la función para comportamiento no interactivo
    analisis_presupuesto_servicios.auto = args.auto
    analisis_presupuesto_servicios()
