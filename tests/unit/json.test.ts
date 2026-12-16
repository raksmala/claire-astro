import { describe, expect, it } from 'vitest';
import { scriptJson } from '@/lib/json';

describe('scriptJson', () => {
  it('cannot close the script tag it sits in', () => {
    const out = scriptJson({ holder: '</script><img src=x onerror=alert(1)>' });
    expect(out).not.toContain('</script>');
    expect(JSON.parse(out)).toEqual({ holder: '</script><img src=x onerror=alert(1)>' });
  });
});
