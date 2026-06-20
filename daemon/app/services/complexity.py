import ast
import re

def calculate_complexity(code: str, language: str = "python") -> dict:
    """
    Computes local complexity metrics from a given code buffer.
    Uses AST parsing for Python, falls back to indentation & structural scanning for other languages.
    """
    result = {
        "lines_count": len(code.splitlines()),
        "cognitive_complexity": 0,
        "warnings": []
    }
    
    if language.lower() == "python":
        try:
            tree = ast.parse(code)
            complexity = 0
            
            for node in ast.walk(tree):
                # Add complexity points for branch nodes and conditions
                if isinstance(node, (ast.If, ast.For, ast.While, ast.ExceptHandler, ast.With)):
                    complexity += 1
                elif isinstance(node, ast.BoolOp):
                    complexity += len(node.values) - 1
            
            result["cognitive_complexity"] = complexity
            
            if complexity > 10:
                result["warnings"].append("High cognitive complexity detected. Consider extracting inner logic.")
                
        except SyntaxError:
            # Code fragment might be partial or invalid, fallback to pattern matches
            result["cognitive_complexity"] = _fallback_complexity_score(code)
    else:
        # Fallback parsing for non-Python languages
        result["cognitive_complexity"] = _fallback_complexity_score(code)
        
    return result

def _fallback_complexity_score(code: str) -> int:
    score = 0
    # Simple regex matches for common control statements in TS/JS, Java, C#, Go
    branches = re.findall(r"\b(if|for|while|catch|switch|&&|\|\|)\b", code)
    score += len(branches)
    
    # Check indentation depth to gauge nested complexity
    lines = code.splitlines()
    max_indent = 0
    for line in lines:
        leading_spaces = len(line) - len(line.lstrip())
        if leading_spaces > max_indent:
            max_indent = leading_spaces
            
    # Add weight for deep indentations (typically 4 spaces per depth tab)
    score += int(max_indent / 4)
    return score
