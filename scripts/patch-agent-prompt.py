# Pushes the current PROMPT from elevenlabs-agent.py to the LIVE agent (no new agent is created).
# Run on the PC: python scripts/patch-agent-prompt.py "C:\path\pay-alone.env"
# Needs ELEVENLABS_API_KEY and the live agent id (ELEVENLABS_AGENT_ID) in that env file. Nothing is printed but the status.
import json, re, sys, urllib.request
env = dict(l.strip().split("=", 1) for l in open(sys.argv[1], encoding="utf-8") if "=" in l and not l.startswith("#"))
key = env["ELEVENLABS_API_KEY"].strip('"\''); aid = env["ELEVENLABS_AGENT_ID"].strip('"\'')
src = open(__file__.replace("patch-agent-prompt", "elevenlabs-agent"), encoding="utf-8").read()
prompt = re.search(r'PROMPT = """(.*?)"""', src, re.S).group(1)
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/convai/agents/{aid}", method="PATCH",
    data=json.dumps({"conversation_config": {"agent": {"prompt": {"prompt": prompt}}}}).encode(),
    headers={"xi-api-key": key, "content-type": "application/json"})
print(urllib.request.urlopen(req).status)
