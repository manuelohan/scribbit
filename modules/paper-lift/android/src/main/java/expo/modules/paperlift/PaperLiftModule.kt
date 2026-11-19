package expo.modules.paperlift

import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PaperLiftModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PaperLift")

    AsyncFunction("liftDrawing") { _: String, _: List<Double> ->
      throw CodedException("ERR_NOT_READY", "liftDrawing lands in M4", null)
    }

    AsyncFunction("presentStoreProduct") { _: String -> false }
  }
}
