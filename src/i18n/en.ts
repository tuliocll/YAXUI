// English is the source language: every other file must have exactly these keys.
// {name} placeholders are filled in by t(key, { name }). A key ending in _one is
// used instead of its base key when { count: 1 } is passed.
const en = {
  'header.addIsos': 'Add ISOs',

  'empty.title': 'Drop Xbox ISO files here',
  'empty.hint': 'Or pick them from a folder. You can add several at once.',
  'empty.browse': 'Browse for ISOs',

  'list.label': 'Conversion queue',
  'list.game': 'Game',
  'list.size': 'Size',
  'list.status': 'Status',

  'status.queued': 'Queued',
  'status.converting': 'Converting',
  'status.completed': 'Done',
  'status.error': 'Failed',

  'row.convert': 'Convert {name}',
  'row.options': 'Options for {name}',
  'row.extractsTo': 'Extracts to {path}',
  'row.starting': 'Starting…',
  'row.chooseDestination': 'Choose Destination…',
  'row.useDefaultDestination': 'Use Default Destination',
  'row.remove': 'Remove from Queue',
  'row.errorTitle': '{name} failed',
  'row.errorShow': 'Show the full error',
  'row.copy': 'Copy',
  'row.copied': 'Copied',
  'row.close': 'Close',

  'footer.destination': 'Destination',
  'footer.sameFolder': 'Same folder as each ISO',
  'footer.openDestination': 'Open destination folder',
  'footer.resetDestination': "Use each ISO's folder",
  'footer.clearAll': 'Clear All',
  'footer.clearDone': 'Clear Done',
  'footer.stopping': 'Stopping…',
  'footer.converting': 'Converting {converting} · {pending} left · {done} done',
  'footer.summary': '{count} games · {size} · {done} done',
  'footer.summary_one': '{count} game · {size} · {done} done',
  'footer.stop': 'Stop',
  'footer.convert': 'Convert',
  'footer.convertCount': 'Convert {count}',

  'clearAll.title': 'Remove every game from the queue?',
  'clearAll.detail': 'Converted files stay on disk.',
  'clearAll.ok': 'Remove All',
  'clearAll.cancel': 'Keep',

  'settings.open': 'Settings',
  'settings.title': 'Settings',
  'settings.description': 'Conversion, appearance and language.',
  'settings.parallel': 'Parallel Processing',
  'settings.parallelHint': 'Convert several games at the same time.',
  'settings.concurrency': 'Games at Once',
  'settings.concurrencyHint': 'More at once finishes the queue sooner but loads the disk harder.',
  'settings.theme': 'Theme',
  'settings.theme.system': 'System',
  'settings.theme.light': 'Light',
  'settings.theme.dark': 'Dark',
  'settings.language': 'Language',
  'settings.openSource': 'YAXUI is free and open source (MIT). Code, issues and translations are on GitHub.',
  'settings.cancel': 'Cancel',
  'settings.save': 'Save Settings',

  'update.title': 'YAXUI {version} is available',
  'update.detail': 'Install it now? The app will restart.',
  'update.ok': 'Update',
  'update.cancel': 'Later',
}

export default en
