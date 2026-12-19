# Contribute to Bitpont Agent Benchmark

Check the [Bitpont documentation](https://www.bitpont.com/help/ai-agents/validate-agent-workflows/) and inspect the named tools with `bitpont_getTool` before editing the guide. Use only proposed public discovery inputs. Separate schema validation from a judgment about agent behavior. Exclude live trade requests, wallet steps and real decision logs.

Use the official HTTPS endpoint and leave credentials out of the connection file. Keep private data and logs out of examples, issues and pull requests. Follow [security reporting](SECURITY.md) for sensitive concerns.

The read-only workflow checks the tracked files, client settings, tool names, example arguments and links without contacting Bitpont. Review any change to the expected example alongside the corresponding schema. This branch builds and publishes no package.
