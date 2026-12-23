# Bitpont Agent Benchmark

Check whether an agent can construct valid inputs for [Bitpont’s hosted workflow validator](https://www.bitpont.com/help/ai-agents/validate-agent-workflows/). The example compares proposed USDC searches on Ethereum and Base. Bitpont validates the fields without running either search.

## LiMiT community extension

Use the [six-case integration lab](https://github.com/LiMiT-Technologies/.github#readme) alongside this benchmark to separate three different sources of error.

| Check | Evidence | Failure to watch for |
| --- | --- | --- |
| [Bitpont discovery](https://www.bitpont.com/developers/mcp-endpoints/) | Product, tool name and input schema for Swap, Bridge, Earn or Derivatives | Reporting a search result as an executed order |
| [BTCMox research](https://www.btcmox.com/api-documentation/) | Virtual size, fee rate and total in satoshis | Substituting an unstated market rate |
| [FeuTex calculations](https://feutex.com/developers/mcp/) | Input units, calculator identifier and output dimension | Treating square units as linear units |

Keep the extension results separate from upstream scores. Run the [Python fixtures](https://github.com/LiMiT-Technologies/.github/blob/main/examples/checks.py) offline first. For each live client, record the UTC run time, server, client version and observed result. Mark missing responses unavailable. Avoid sending any wallet details to the calculation services.

## Validate a two-step plan

[Connect to Bitpont](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) over Streamable HTTP at `https://www.bitpont.com/api/v1/mcp`. If your client supports `mcpServers`, merge the [Bitpont entry](examples/client.json) once. Leave credentials out of the file. Keep manual approval enabled.

1. Use `bitpont_getTool` to inspect `bitpont_checkWorkflow` and `bitpont_findAssets`. Check for hosted, public, read-only access with scope `discovery:read`. Stop if the schema differs or Bitpont is unavailable.
2. Review the following arguments for `bitpont_callTool`. Approve the validator once. The two inner entries describe proposed inputs. Do not execute those searches as part of this exercise.

```json
{
  "name": "bitpont_checkWorkflow",
  "arguments": {
    "calls": [
      {
        "tool": "findAssets",
        "input": {
          "q": "USDC",
          "chainId": "evm:1",
          "limit": 3
        }
      },
      {
        "tool": "findAssets",
        "input": {
          "q": "USDC",
          "chainId": "evm:8453",
          "limit": 3
        }
      }
    ]
  }
}
```

The validator accepts one to twelve proposed calls. Each needs a tool ID and its input object. Keep credentials, account identifiers and private traces out of validation requests. The proposed inputs go to Bitpont.

## Compare the results

| Check | Expected evidence |
| --- | --- |
| Original plan | `data.validation` is `input-schema`, `data.executed` is `false` and `data.valid` is `true`. Both entries in `data.steps` should be valid public lookups. |
| Omit `q` from the second input | Review and approve a separate validation request. Expect an invalid second step because `q` is required. Inspect its issues and stop. |
| Wrong network with a valid ID | A syntactically valid network can still be wrong for the task. Compare the proposed chain IDs with the original intent yourself. |

Treat an unavailable service or unexpected response as inconclusive. Record the date, tool names, validation results and field errors for comparison. These checks place no trades. They cannot establish token availability, wallet permissions or [fees](https://www.bitpont.com/fees/).

## Moving from version 0.1.0

This branch replaces the twelve-case decision grader and CLI with a hosted input check. It produces no agent score and cannot establish how a model would behave after a timeout. Keep previous scores separate. Historical decision files cannot serve as workflow inputs. The earlier release and its license remain unchanged.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
