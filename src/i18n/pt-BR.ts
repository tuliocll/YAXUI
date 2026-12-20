import type { Translation } from '.'

const ptBR: Translation = {
  'header.addIsos': 'Adicionar ISOs',

  'empty.title': 'Solte aqui os arquivos ISO de Xbox',
  'empty.hint': 'Ou escolha numa pasta. Dá para adicionar vários de uma vez.',
  'empty.browse': 'Procurar ISOs',

  'list.label': 'Fila de conversão',
  'list.game': 'Jogo',
  'list.size': 'Tamanho',
  'list.status': 'Status',

  'status.queued': 'Na fila',
  'status.converting': 'Convertendo',
  'status.completed': 'Pronto',
  'status.error': 'Falhou',

  'row.convert': 'Converter {name}',
  'row.options': 'Opções de {name}',
  'row.extractsTo': 'Extrai para {path}',
  'row.starting': 'Iniciando…',
  'row.chooseDestination': 'Escolher destino…',
  'row.useDefaultDestination': 'Usar destino padrão',
  'row.remove': 'Remover da fila',
  'row.errorTitle': 'Falha em {name}',
  'row.errorShow': 'Ver o erro completo',
  'row.copy': 'Copiar',
  'row.copied': 'Copiado',
  'row.close': 'Fechar',

  'footer.destination': 'Destino',
  'footer.sameFolder': 'Mesma pasta de cada ISO',
  'footer.openDestination': 'Abrir pasta de destino',
  'footer.resetDestination': 'Usar a pasta de cada ISO',
  'footer.clearAll': 'Limpar tudo',
  'footer.clearDone': 'Limpar prontos',
  'footer.stopping': 'Parando…',
  'footer.converting': 'Convertendo {converting} · faltam {pending} · {done} prontos',
  'footer.summary': '{count} jogos · {size} · {done} prontos',
  'footer.summary_one': '{count} jogo · {size} · {done} prontos',
  'footer.stop': 'Parar',
  'footer.convert': 'Converter',
  'footer.convertCount': 'Converter {count}',

  'clearAll.title': 'Remover todos os jogos da fila?',
  'clearAll.detail': 'Os arquivos já convertidos continuam no disco.',
  'clearAll.ok': 'Remover tudo',
  'clearAll.cancel': 'Manter',

  'settings.open': 'Configurações',
  'settings.title': 'Configurações',
  'settings.description': 'Conversão, aparência e idioma.',
  'settings.parallel': 'Processamento paralelo',
  'settings.parallelHint': 'Converte vários jogos ao mesmo tempo.',
  'settings.concurrency': 'Jogos ao mesmo tempo',
  'settings.concurrencyHint': 'Mais jogos de uma vez terminam a fila antes, mas exigem mais do disco.',
  'settings.theme': 'Tema',
  'settings.theme.system': 'Sistema',
  'settings.theme.light': 'Claro',
  'settings.theme.dark': 'Escuro',
  'settings.language': 'Idioma',
  'settings.openSource': 'O YAXUI é livre e open source (MIT). Código, issues e traduções ficam no GitHub.',
  'settings.cancel': 'Cancelar',
  'settings.save': 'Salvar',

  'update.title': 'YAXUI {version} disponível',
  'update.detail': 'Instalar agora? O app será reiniciado.',
  'update.ok': 'Atualizar',
  'update.cancel': 'Depois',
}

export default ptBR
