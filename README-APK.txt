# MyN · RO Classic Idle Build Lab — APK

Versão de teste: **2.1.3** (versionCode 34).  
Branch de correção: `myn/fix-webview-touch-startup`.

## Artefatos

- APK candidato: `MyN-APK-candidate-<run>`
- APK aprovado após os testes: `MyN-RO-Classic-Idle-Build-Lab-2.1.3-APROVADO`

## Validação obrigatória

O pipeline parte do APK 2.1.2, confere o certificado original, atualiza o app sem desinstalar, verifica a persistência de um personagem/marcador local, envia toques reais às cinco abas e, por fim, testa uma instalação limpa. O artefato aprovado só é produzido depois desses passos.

## Assinatura

O APK debug de teste reutiliza a mesma chave por meio do artefato de CI `MyN-debug-signing-stable`, renovado por até 90 dias a cada build. Essa chave é exclusiva para testes. A distribuição pública usa a chave release privada configurada nos secrets `MYN_SIGNING_*`; a troca de debug para release exige uma reinstalação única. A chave release deve permanecer igual em todas as versões públicas.

Os catálogos do jogo são lidos dos arquivos locais empacotados. A atualização opcional busca versões novas do repositório GitHub.
