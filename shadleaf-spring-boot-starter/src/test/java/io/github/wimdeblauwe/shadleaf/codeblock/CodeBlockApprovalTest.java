package io.github.wimdeblauwe.shadleaf.codeblock;

import io.github.wimdeblauwe.shadleaf.test.ComponentRenderTester;
import io.github.wimdeblauwe.shadleaf.test.HtmlApproval;
import java.util.List;
import org.junit.jupiter.api.Test;

/**
 * {@code <sl:code-block>}, rendered into {@code src/test/resources/approved/code-block.approved.html}.
 */
class CodeBlockApprovalTest {

  private final ComponentRenderTester tester = ComponentRenderTester.create();

  @Test
  void textWrapAndCopyButton() {
    HtmlApproval.verifyRenders("code-block", tester, List.of(
        "<sl:code-block>line 1\n  line 2 &lt;x&gt;</sl:code-block>",
        "<sl:code-block wrap>x</sl:code-block>",
        "<sl:code-block copy=\"false\">x</sl:code-block>",
        "<sl:code-block th:with=\"snippet='<b>bold</b>'\">[[${snippet}]]</sl:code-block>",
        "<sl:code-block class=\"mt-4\" id=\"trace\">x</sl:code-block>"));
  }
}
