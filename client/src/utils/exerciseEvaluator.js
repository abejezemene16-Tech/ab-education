/**
 * Client-side HTML / CSS / JS Automated Rule Evaluator
 * HTML, CSS, JS ደንቦችን እና የ JavaScript Syntax/Runtime ስህተቶችን ይፈትሻል
 */
export function evaluateExerciseLocally(
  rules = [],
  {
    html = '',
    css = '',
    js = '',
    consoleOutput = '',
    consoleErrors = [],
    jsNeedsRun = false,
  } = {}
) {
  const safeHtml = String(html || '');
  const safeCss = String(css || '');
  const safeJs = String(js || '');
  const safeConsole = String(consoleOutput || '');
  const safeErrors = Array.isArray(consoleErrors)
    ? consoleErrors.map((e) => String(e).trim()).filter(Boolean)
    : [];

  const normalizedCss = safeCss.replace(/\s+/g, ' ').toLowerCase();
  const normalizedJs = safeJs.replace(/\s+/g, ' ').toLowerCase();

  const feedback = rules.map((rule, index) => {
    const type = rule.type || 'html_contains';
    const rawValue = String(rule.value || '').trim();
    const lowerValue = rawValue.toLowerCase();
    const message = rule.message || `Rule ${index + 1}: ${type} (${rawValue})`;

    let passed;

    switch (type) {
      case 'html_tag': {
        const tag = lowerValue.replace(/[<>]/g, '');
        const regex = new RegExp(`<${tag}(\\s|>|\\/)`, 'i');
        passed = regex.test(safeHtml);
        break;
      }
      case 'html_text': {
        const textOnly = safeHtml
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .toLowerCase();
        passed = textOnly.includes(lowerValue);
        break;
      }
      case 'html_attr': {
        passed = safeHtml.toLowerCase().includes(lowerValue);
        break;
      }
      case 'html_contains': {
        passed = safeHtml.toLowerCase().includes(lowerValue);
        break;
      }
      case 'css_property': {
        const escaped = lowerValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const propRegex = new RegExp(`${escaped}\\s*:`, 'i');
        passed = propRegex.test(safeCss);
        break;
      }
      case 'css_contains': {
        const compactCss = normalizedCss.replace(/\s*:\s*/g, ':');
        const compactVal = lowerValue.replace(/\s+/g, ' ').replace(/\s*:\s*/g, ':');
        passed = compactCss.includes(compactVal);
        break;
      }
      case 'js_contains': {
        passed = normalizedJs.includes(lowerValue.replace(/\s+/g, ' '));
        break;
      }
      case 'console_output': {
        passed = safeConsole.toLowerCase().includes(lowerValue);
        break;
      }
      default: {
        passed = `${safeHtml}\n${safeCss}\n${safeJs}`.toLowerCase().includes(lowerValue);
      }
    }

    return {
      rule_index: index + 1,
      type,
      expected: rawValue,
      message,
      passed,
    };
  });

  // የ JavaScript ስህተቶችን መፈተሽ (script.js ውስጥ ኮድ ካለ ብቻ)
  if (safeJs.trim().length > 0) {
    // 1. ፈጣን Syntax ፍተሻ (ኮዱን ሳያስኬድ አጻጻፉን ብቻ ይፈትሻል)
    let syntaxErrorMsg = '';
    try {
      new Function(safeJs);
    } catch (err) {
      syntaxErrorMsg = err?.message || 'Invalid JavaScript syntax';
    }

    if (syntaxErrorMsg) {
      feedback.push({
        rule_index: feedback.length + 1,
        type: 'js_no_errors',
        expected: 'Valid JavaScript syntax',
        message: `JavaScript Syntax Error: ${syntaxErrorMsg}`,
        passed: false,
      });
    } else if (jsNeedsRun) {
      // 2. script.js ከተቀየረ በኋላ Run Code ካልተጫነ
      feedback.push({
        rule_index: feedback.length + 1,
        type: 'js_no_errors',
        expected: 'Click Run Code',
        message: 'You edited script.js — click "Run Code" first to check for runtime errors',
        passed: false,
      });
    } else if (safeErrors.length > 0) {
      // 3. ከ Sandboxed iframe የመጣ Runtime Error (ለምሳሌ console.lg is not a function)
      feedback.push({
        rule_index: feedback.length + 1,
        type: 'js_no_errors',
        expected: 'Zero JavaScript errors',
        message: `JavaScript Runtime Error: ${safeErrors[0]}`,
        passed: false,
      });
    }
  }

  const passedCount = feedback.filter((f) => f.passed).length;
  const allPassed = feedback.length > 0 ? passedCount === feedback.length : true;

  return {
    status: allPassed ? 'passed' : 'failed',
    passed_count: passedCount,
    total_rules: feedback.length,
    feedback,
  };
}