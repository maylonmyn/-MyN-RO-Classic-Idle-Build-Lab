# Assinatura persistente do APK Android

O workflow aceita uma chave de assinatura permanente por GitHub Actions Secrets. A chave privada nunca deve ser commitada no repositório.

## Segredos necessários

- `MYN_ANDROID_KEYSTORE_BASE64`: arquivo JKS convertido para Base64, sem quebras de linha.
- `MYN_ANDROID_KEYSTORE_PASSWORD`: senha do keystore.
- `MYN_ANDROID_KEY_ALIAS`: alias da chave.
- `MYN_ANDROID_KEY_PASSWORD`: senha da chave.

## Configuração

1. Gere um keystore JKS localmente com `keytool -genkeypair`. Guarde o arquivo e as senhas em local seguro.
2. Converta o arquivo para Base64. No Linux/macOS: `base64 -w 0 myn-builds-release.jks` (no macOS, use `base64 myn-builds-release.jks | tr -d '\\n'`).
3. No GitHub, abra o repositório MyN Builds → Settings → Secrets and variables → Actions → New repository secret.
4. Cadastre os quatro nomes exatamente como listados acima.
5. Execute o workflow novamente. Ele assinará o APK e validará a assinatura antes da publicação.

Se os segredos não estiverem configurados, o workflow continuará gerando APK debug para testes e identificará isso nas notas da release.

**Importante:** a chave nova não permite atualizar diretamente o APK 0.2.0, porque esse APK foi assinado com outra chave privada que não está disponível. A assinatura persistente passa a valer para as versões assinadas a partir da configuração desta chave. Não desinstale um APK com dados importantes sem exportar e testar a restauração do backup.

## Publicação de Releases
Se o token padrão do workflow não tiver permissão para criar releases no repositório, cadastre um token fine-grained com acesso Contents: Read and write como segredo `MYN_GITHUB_RELEASE_TOKEN`. Sem esse segredo, o APK continuará sendo compilado e disponibilizado como artefato da execução do Actions, mas a criação da Release será ignorada.
