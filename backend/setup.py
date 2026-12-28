from pathlib import Path
from setuptools import setup, find_packages
reqs = Path(__file__).with_name("requirements.txt").read_text().split()
setup(name="falsealarm", version="0.1.0", python_requires=">=3.13,<3.14",
    package_dir={"": "src"}, packages=find_packages("src"), install_requires=reqs)