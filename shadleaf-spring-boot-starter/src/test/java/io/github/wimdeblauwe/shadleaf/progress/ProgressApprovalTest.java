package io.github.wimdeblauwe.shadleaf.progress;

import io.github.wimdeblauwe.shadleaf.test.ComponentRenderTester;
import io.github.wimdeblauwe.shadleaf.test.HtmlApproval;
import java.util.List;
import org.junit.jupiter.api.Test;

/**
 * {@code <sl:progress>}, rendered into {@code src/test/resources/approved/progress.approved.html}.
 */
class ProgressApprovalTest {

  private final ComponentRenderTester tester = ComponentRenderTester.create();

  @Test
  void progress() {
    HtmlApproval.verifyRenders("progress", tester, List.of(
        "<sl:progress value=\"33\" aria-label=\"Upload\"/>",
        "<sl:progress value=\"3\" max=\"8\" aria-label=\"Steps done\"/>",
        "<sl:progress aria-label=\"Loading\"/>",
        "<sl:progress value=\"66\" aria-labelledby=\"upload-label\" id=\"upload\" class=\"ms-2\"/>"));
  }
}
