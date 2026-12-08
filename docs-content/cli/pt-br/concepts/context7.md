

# O Context7 no workflow

Durante o tutorial [03](/docs/pt-br/getting-started/03-trabalhando-com-ia), a IA escreveu a integração de confirmação de vaga com o gateway de pagamento. Para acertar, ela precisava da API atual do gateway, e não da versão que o modelo decorou no treinamento. A memória de um modelo envelhece, e API de pagamento muda rápido. É para esse buraco que existe a integração Context7, o serviço de pesquisa de documentação atual de libraries, frameworks, SDKs, APIs, CLIs e clouds.

## O gatilho

A regra de operação mora no `profile/context7.md` do config, a prateleira descrita em [profile](/docs/pt-br/concepts/profile). O gatilho é direto. **ANTES de responder sobre library/framework/SDK/API/CLI/cloud, o agent consulta o Context7**, que resolve o ID da library e busca a documentação atual pela tool MCP. A memória do modelo envelhece. A documentação da fonte, não.

## Como o kit entrega

O wizard do `golmet install` registra a tool MCP do Context7 no engine, e o catálogo marca a integração. O setup guiado (`gm-setup`, opcional) valida a instalação com um smoke test. A API key é opcional e grátis em context7.com. Ela fica no `profile/` da instância, nunca no repo.

## A fronteira

O Context7 é pesquisa de documentação pública. O dado do produto, como a org, os tokens e os requisitos, nunca vai na consulta. No MeuApp, a IA consultou o Context7 para saber como o gateway confirma pagamentos. O COMO o MeuApp confirma a vaga está na RN-001. Uma coisa é a API do mundo, outra é a regra do seu produto.
