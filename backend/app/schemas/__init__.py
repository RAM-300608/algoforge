from pydantic import field_validator
from pydantic import BaseModel
from pydantic import Field
from pydantic import model_validator
from typing import Literal

class Login(BaseModel):
    email: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=8, max_length=128)

class Register(Login):
    name: str = Field(min_length=1, max_length=80)

class Event(BaseModel):
    kind: Literal["view", "run", "bench"]
    algorithm: str = Field(max_length=40)
    text: str = Field(max_length=200)

class Profile(BaseModel):
    name: str = Field(min_length=1, max_length=80)

class PasswordChange(BaseModel):
    current: str = Field(max_length=128)
    new: str = Field(min_length=8, max_length=128)

class Role(BaseModel):
    role: Literal["student", "admin"]

class Bench(BaseModel):
    algorithms: list[str] = Field(min_length=1, max_length=3)
    pattern: Literal["random", "sorted", "reversed", "duplicates"] = "random"
    runs: int = Field(5, ge=1, le=10)

class Test(BaseModel):
    hidden: bool = False
    args: list
    expected: bool | int | float | str | list | dict

class ProblemIn(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    level: Literal["Easy", "Medium", "Hard"]
    text: str = Field(min_length=1, max_length=2000)
    params: str = Field(max_length=100, pattern=r"^[A-Za-z_][A-Za-z0-9_, ]*$")
    tests: list[Test] = Field(min_length=1, max_length=30)

    @model_validator(mode="after")
    def has_example(self):
        if all(t.hidden for t in self.tests):
            raise ValueError("at least one test must be visible, to show as the example")
        return self

class QuestionIn(BaseModel):
    topic: str = Field(min_length=1, max_length=40)
    question: str = Field(min_length=1, max_length=300)
    options: list[str] = Field(min_length=2, max_length=6)
    answer: int = Field(ge=0)  # position in options, starting at 0
    why: str = Field(max_length=500)

    @model_validator(mode="after")
    def answer_exists(self):
        if self.answer >= len(self.options):
            raise ValueError("answer must point to one of the options")
        return self

class SubmissionIn(BaseModel):
    problem: str = Field(max_length=40)

    @field_validator("problem")
    @classmethod
    def not_server_judged(cls, value):
        if value.startswith("db-"):
            raise ValueError("server-judged results are recorded by the server")
        return value
    verdict: Literal["Accepted", "Wrong answer", "Runtime error", "Time limit exceeded"]

class AttemptIn(BaseModel):
    topic: str = Field(max_length=40)
    score: int = Field(ge=0, le=1000)
    total: int = Field(ge=1, le=1000)

class AlgorithmIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    kind: Literal["Sorting", "Searching", "Graphs", "Trees", "Greedy", "Dynamic programming", "Divide and conquer"]
    about: str = Field(min_length=1, max_length=2000)
    code: str = Field(min_length=1, max_length=4000)
    best: str = Field(max_length=40)
    average: str = Field(max_length=40)
    worst: str = Field(max_length=40)
    space: str = Field(max_length=40)
    use: str = Field(max_length=300)
    # only our own visualization pages, never an outside address
    link: str = Field("/visualizer", max_length=100, pattern=r"^/(visualizer|structures|graphs|techniques)(\?[\w=&%-]*)?$")
