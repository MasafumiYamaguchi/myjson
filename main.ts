import { readFile } from "fs/promises";

type JSONvalue =
  | null
  | boolean
  | number
  | string
  | JSONvalue[]
  | { [key: string]: JSONvalue };

class Parser {
  input: string = "";
  pos: number = 0;

  parse(input: string): JSONvalue {
    this.input = input;
    this.pos = 0;
    const value: JSONvalue = this.parseValue();
    this.skipWhiteSpace();
    if (this.peek()) {
      throw new Error("syntax error");
    }
    return value;
  }

  parseValue(): JSONvalue {
    this.skipWhiteSpace();

    const char = this.peek();

    if (this.input.slice(this.pos, this.pos + 4) === "null") {
      this.pos += 4;
      return null;
    } else if (char === "{") {
      return this.parseObject();
    } else if (char === "[") {
      return this.parseArray();
    } else if (char === '"') {
      return this.parseString();
    } else if (char === "-" || char?.match(/[0-9]/)) {
      return this.parseNumber();
    } else if (this.input.slice(this.pos, this.pos + 4) === "true") {
      this.pos += 4;
      return true;
    } else if (this.input.slice(this.pos, this.pos + 5) === "false") {
      this.pos += 5;
      return false;
    } else {
      throw new Error(`unexpected charactor: ${char}`);
    }
  }

  parseObject(): { [key: string]: JSONvalue } {
    const result: { [key: string]: JSONvalue } = {};

    this.pos++;
    this.skipWhiteSpace();

    if (this.peek() === "}") {
      this.pos++;
      return result;
    }

    while (this.peek() !== "}") {
      const key: string = this.parseString();

      this.skipWhiteSpace();

      if (this.peek() !== ":") {
        throw new Error("unexpected ':'");
      }

      this.pos++;
      this.skipWhiteSpace();

      const value = this.parseValue();
      result[key] = value;

      this.skipWhiteSpace();

      if (this.peek() === ",") {
        this.pos++;
        this.skipWhiteSpace();
        continue;
      } else if (this.peek() === "}") {
        this.pos++;
        break;
      } else {
        throw new Error("syntax error");
      }
    }
    return result;
  }

  parseArray(): JSONvalue[] {
    const result: JSONvalue[] = [];
    this.pos++;
    this.skipWhiteSpace();
    if (this.peek() === "]") {
      this.pos++;
      this.skipWhiteSpace();
      return result;
    }
    this.skipWhiteSpace();
    while (this.peek() !== "]") {
      result.push(this.parseValue());
      this.skipWhiteSpace();
      if (this.peek() === ",") {
        this.pos++;
        this.skipWhiteSpace();
        continue;
      } else if (this.peek() === "]") {
        this.pos++;
        break;
      } else {
        throw new Error("syntax error");
      }
    }
    return result;
  }

  parseString(): string {
    const temp: string[] = [];
    this.pos++;

    while (this.peek() !== '"' && this.pos < this.input.length) {
      temp.push(this.peek());
      this.pos++;
    }

    if (this.peek() !== '"') {
      throw new Error("unterminated string");
    }

    this.pos++;
    return temp.join("");
  }

  parseNumber(): number {
    const start = this.pos;

    if (this.peek() === "-") {
      this.pos++;
    }
    if (this.peek() === "0") {
      this.pos++;
    } else if (this.peek()?.match(/[1-9]/)) {
      this.pos++;

      while (this.peek()?.match(/[0-9]/)) {
        this.pos++;
      }
    } else {
      throw new Error("invalid number");
    }

    if (this.peek() === ".") {
      this.pos++;
      if (this.peek()?.match(/[0-9]/)) {
        while (this.peek()?.match(/[0-9]/)) {
          this.pos++;
        }
      } else {
        throw new Error("syntax error");
      }
    }

    const value: number = Number(this.input.slice(start, this.pos));

    return value;
  }

  skipWhiteSpace() {
    while (
      this.peek() === " " ||
      this.peek() === "\t" ||
      this.peek() === "\n" ||
      this.peek() === "\r"
    ) {
      this.pos++;
    }
  }

  peek() {
    return this.input[this.pos];
  }
}

function parse(input: string): JSONvalue {
  const parser = new Parser();
  return parser.parse(input);
}

async function main() {
  const input = await readFile("example.txt", "utf-8");
  console.log(parse(input));
}

main();
