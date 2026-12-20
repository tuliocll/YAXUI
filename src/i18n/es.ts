import type { Translation } from '.'

const es: Translation = {
  'header.addIsos': 'Añadir ISOs',

  'empty.title': 'Suelta aquí los archivos ISO de Xbox',
  'empty.hint': 'O elígelos desde una carpeta. Puedes añadir varios a la vez.',
  'empty.browse': 'Buscar ISOs',

  'list.label': 'Cola de conversión',
  'list.game': 'Juego',
  'list.size': 'Tamaño',
  'list.status': 'Estado',

  'status.queued': 'En cola',
  'status.converting': 'Convirtiendo',
  'status.completed': 'Listo',
  'status.error': 'Falló',

  'row.convert': 'Convertir {name}',
  'row.options': 'Opciones de {name}',
  'row.extractsTo': 'Extrae a {path}',
  'row.starting': 'Iniciando…',
  'row.chooseDestination': 'Elegir destino…',
  'row.useDefaultDestination': 'Usar destino predeterminado',
  'row.remove': 'Quitar de la cola',
  'row.errorTitle': 'Error en {name}',
  'row.errorShow': 'Ver el error completo',
  'row.copy': 'Copiar',
  'row.copied': 'Copiado',
  'row.close': 'Cerrar',

  'footer.destination': 'Destino',
  'footer.sameFolder': 'La misma carpeta de cada ISO',
  'footer.openDestination': 'Abrir carpeta de destino',
  'footer.resetDestination': 'Usar la carpeta de cada ISO',
  'footer.clearAll': 'Vaciar todo',
  'footer.clearDone': 'Quitar listos',
  'footer.stopping': 'Deteniendo…',
  'footer.converting': 'Convirtiendo {converting} · quedan {pending} · {done} listos',
  'footer.summary': '{count} juegos · {size} · {done} listos',
  'footer.summary_one': '{count} juego · {size} · {done} listos',
  'footer.stop': 'Detener',
  'footer.convert': 'Convertir',
  'footer.convertCount': 'Convertir {count}',

  'clearAll.title': '¿Quitar todos los juegos de la cola?',
  'clearAll.detail': 'Los archivos ya convertidos se quedan en el disco.',
  'clearAll.ok': 'Quitar todo',
  'clearAll.cancel': 'Mantener',

  'settings.open': 'Ajustes',
  'settings.title': 'Ajustes',
  'settings.description': 'Conversión, apariencia e idioma.',
  'settings.parallel': 'Procesamiento en paralelo',
  'settings.parallelHint': 'Convierte varios juegos al mismo tiempo.',
  'settings.concurrency': 'Juegos a la vez',
  'settings.concurrencyHint': 'Más a la vez termina la cola antes, pero exige más al disco.',
  'settings.theme': 'Tema',
  'settings.theme.system': 'Sistema',
  'settings.theme.light': 'Claro',
  'settings.theme.dark': 'Oscuro',
  'settings.language': 'Idioma',
  'settings.openSource': 'YAXUI es libre y de código abierto (MIT). El código, los issues y las traducciones están en GitHub.',
  'settings.cancel': 'Cancelar',
  'settings.save': 'Guardar',

  'update.title': 'YAXUI {version} está disponible',
  'update.detail': '¿Instalar ahora? La app se reiniciará.',
  'update.ok': 'Actualizar',
  'update.cancel': 'Más tarde',
}

export default es
