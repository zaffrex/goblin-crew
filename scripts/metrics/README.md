# 결정 찾아보기 셈 (#1167, #89)

`agent.yml`의 `Count decision lookups` step이 실행마다 숫자만 남긴다(artifact `lookup-<role>-<run_id>`, 30일).
`before_first_edit`는 Edit·Write·MultiEdit·NotebookEdit 기준이다. Bash로 고친 파일은 안 잡힌다.

모으기:

```
for r in $(gh run list -w agent.yml -L 100 --json databaseId -q '.[].databaseId'); do
  gh run download "$r" -p 'lookup-*' -D /tmp/lookups/$r 2>/dev/null
done
jq -s . /tmp/lookups/*/*/lookup.json
```
